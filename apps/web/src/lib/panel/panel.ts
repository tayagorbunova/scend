import type { Stamp, Wear } from "@scend/contracts";

export const PANEL_PARAM = "panel";

export const PANEL_HEADER = "x-scend-panel";

export type FragranceView = "diary" | "log";

type WearTarget = { kind: "new" } | { kind: "saved"; id: Wear["id"] };

export type Panel =
  | { kind: "fragrance"; id: Stamp["id"]; view: FragranceView }
  | { kind: "fragrance-wear"; id: Stamp["id"]; wear: WearTarget }
  | { kind: "new-stamp" }
  | { kind: "stamp"; id: Stamp["id"] }
  | { kind: "wear"; wear: WearTarget };

export type PanelWidth = "wide" | "narrow";

const NEW_SEGMENT = "new";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isId(segment: string | undefined): segment is string {
  return segment !== undefined && UUID_PATTERN.test(segment);
}

function readWear(segment: string | undefined): WearTarget | null {
  if (segment === NEW_SEGMENT) {
    return { kind: "new" };
  }

  if (isId(segment)) {
    return { kind: "saved", id: segment };
  }

  return null;
}

function writeWear(wear: WearTarget) {
  if (wear.kind === "new") {
    return NEW_SEGMENT;
  }

  return wear.id;
}

function readFragrancePanel(id: string, section?: string, wearSegment?: string): Panel | null {
  if (section === undefined) {
    return { kind: "fragrance", id, view: "diary" };
  }

  if (section !== "log") {
    return null;
  }

  if (wearSegment === undefined) {
    return { kind: "fragrance", id, view: "log" };
  }

  const wear = readWear(wearSegment);

  return wear && { kind: "fragrance-wear", id, wear };
}

export function readPanel(value: string | null): Panel | null {
  const [kind, id, section, wearSegment, ...rest] = value?.split("/") ?? [];

  if (rest.length > 0) {
    return null;
  }

  if (kind === "fragrance" && isId(id)) {
    return readFragrancePanel(id, section, wearSegment);
  }

  if (kind === "editor" && id === undefined) {
    return { kind: "new-stamp" };
  }

  if (kind === "editor" && isId(id) && section === undefined) {
    return { kind: "stamp", id };
  }

  const wear = readWear(id);

  if (kind === "wear" && wear && section === undefined) {
    return { kind: "wear", wear };
  }

  return null;
}

export function writePanel(panel: Panel) {
  switch (panel.kind) {
    case "fragrance":
      return panel.view === "log" ? `fragrance/${panel.id}/log` : `fragrance/${panel.id}`;
    case "fragrance-wear":
      return `fragrance/${panel.id}/log/${writeWear(panel.wear)}`;
    case "new-stamp":
      return "editor";
    case "stamp":
      return `editor/${panel.id}`;
    case "wear":
      return `wear/${writeWear(panel.wear)}`;
  }
}

export function hrefWithPanel(path: string, panel: Panel | null) {
  if (!panel) {
    return path;
  }

  return `${path}?${PANEL_PARAM}=${writePanel(panel)}`;
}

export function getPanelWidth(panel: Panel): PanelWidth {
  return panel.kind === "wear" ? "narrow" : "wide";
}

export function getStampPanel(stamp: Pick<Stamp, "id" | "status">): Panel {
  if (stamp.status === "draft") {
    return { kind: "stamp", id: stamp.id };
  }

  return { kind: "fragrance", id: stamp.id, view: "diary" };
}
