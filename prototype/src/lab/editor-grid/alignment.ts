import { STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import type Konva from "konva";
import { getBottleBounds } from "./bottle-bounds";

type Box = { left: number; top: number; right: number; bottom: number };

export type Match = { axis: "x" | "y"; at: number; from: number; to: number; label: string };

export type Alignment = { centredX: boolean; centredY: boolean; matches: Match[] };

export type SnapLine = { index: number; at: number };

export type Centre = { x: number; y: number };

const ELEMENT_ID = /^(photo|text)-/;
const MIDDLE = 1;
const NAMED_MATCHES = 2;

export function getContentCentre(content: { x: number; y: number; scale: number }): Centre {
  return { x: content.x + (STAMP_WIDTH / 2) * content.scale, y: content.y + (STAMP_HEIGHT / 2) * content.scale };
}

export function isElement(node: Konva.Node) {
  return ELEMENT_ID.test(node.id());
}

function middle(from: number, to: number) {
  return (from + to) / 2;
}

export function xLines(box: Box) {
  return [box.left, middle(box.left, box.right), box.right];
}

export function yLines(box: Box) {
  return [box.top, middle(box.top, box.bottom), box.bottom];
}

export function getVisibleBox(node: Konva.Node, stamp: Konva.Node): Box {
  let rect = { x: 0, y: 0, width: node.width(), height: node.height() };

  if (node.getClassName() === "Text") {
    const text = node as Konva.Text;
    const padding = text.padding();
    rect = { x: padding, y: padding, width: text.getTextWidth(), height: text.height() - padding * 2 };
  }

  const image = node.getClassName() === "Image" ? (node as Konva.Image).image() : undefined;

  if (image instanceof HTMLImageElement) {
    const bounds = getBottleBounds(image);
    rect = {
      x: bounds.left * node.width(),
      y: bounds.top * node.height(),
      width: (bounds.right - bounds.left) * node.width(),
      height: (bounds.bottom - bounds.top) * node.height(),
    };
  }

  const transform = node.getAbsoluteTransform(stamp);
  const corners = [
    transform.point({ x: rect.x, y: rect.y }),
    transform.point({ x: rect.x + rect.width, y: rect.y }),
    transform.point({ x: rect.x, y: rect.y + rect.height }),
    transform.point({ x: rect.x + rect.width, y: rect.y + rect.height }),
  ];
  const xs = corners.map((corner) => corner.x);
  const ys = corners.map((corner) => corner.y);

  return { left: Math.min(...xs), top: Math.min(...ys), right: Math.max(...xs), bottom: Math.max(...ys) };
}

function getOthers(node: Konva.Node) {
  return (node.getStage()?.find((candidate: Konva.Node) => candidate !== node && isElement(candidate)) ?? []).filter(
    (candidate) => candidate.isVisible(),
  );
}

export function getSnapLines(node: Konva.Node, stamp: Konva.Node, options: { withItems: boolean; centre: Centre }) {
  const boxes = options.withItems ? getOthers(node).map((other) => getVisibleBox(other, stamp)) : [];

  return {
    x: [{ index: MIDDLE, at: options.centre.x }, ...boxes.flatMap((box) => xLines(box).map((at, index) => ({ index, at })))],
    y: [{ index: MIDDLE, at: options.centre.y }, ...boxes.flatMap((box) => yLines(box).map((at, index) => ({ index, at })))],
  };
}

function findLine(lines: number[], targets: number[], tolerance: number) {
  const index = lines.findIndex((line, position) => Math.abs(line - targets[position]!) <= tolerance);

  return index === -1 ? null : targets[index]!;
}

export function findAlignment(
  node: Konva.Node,
  stamp: Konva.Node,
  centre: Centre,
  tolerance: number,
  describe: (nodeId: string) => string,
): Alignment {
  const box = getVisibleBox(node, stamp);
  const others = getOthers(node).map((other) => ({ box: getVisibleBox(other, stamp), label: describe(other.id()) }));
  const matches: Match[] = [];

  for (const other of others) {
    const x = findLine(xLines(box), xLines(other.box), tolerance);
    const y = findLine(yLines(box), yLines(other.box), tolerance);

    if (x !== null) {
      matches.push({
        axis: "x",
        at: x,
        from: Math.min(box.top, other.box.top),
        to: Math.max(box.bottom, other.box.bottom),
        label: other.label,
      });
    }

    if (y !== null) {
      matches.push({
        axis: "y",
        at: y,
        from: Math.min(box.left, other.box.left),
        to: Math.max(box.right, other.box.right),
        label: other.label,
      });
    }
  }

  return {
    centredX: Math.abs(middle(box.left, box.right) - centre.x) <= tolerance,
    centredY: Math.abs(middle(box.top, box.bottom) - centre.y) <= tolerance,
    matches,
  };
}

function describeCentring(alignment: Alignment) {
  if (alignment.centredX && alignment.centredY) {
    return "centred";
  }

  if (alignment.centredX) {
    return "centred horizontally";
  }

  return alignment.centredY ? "centred vertically" : null;
}

export function describeAlignment(alignment: Alignment | null) {
  if (!alignment) {
    return "";
  }

  const labels = [...new Set(alignment.matches.map((match) => match.label))];
  const named = labels.length > NAMED_MATCHES + 1 ? [...labels.slice(0, NAMED_MATCHES), `${labels.length - NAMED_MATCHES} more items`] : labels;
  const lines = labels.length > 0 ? `lined up with ${new Intl.ListFormat("en").format(named)}` : null;
  const text = [describeCentring(alignment), lines].filter(Boolean).join(", ");

  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function hasAlignment(alignment: Alignment | null): alignment is Alignment {
  return alignment !== null && (alignment.centredX || alignment.centredY || alignment.matches.length > 0);
}
