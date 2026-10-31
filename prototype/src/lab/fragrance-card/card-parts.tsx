import type { Concentration, Stamp } from "@scend/contracts";
import { useEffect, useRef, type CSSProperties } from "react";
import { StampThumbnail } from "@/features/collection/stamp-thumbnail";
import { COLLECTION_ROUTE, EDITOR_ROUTE } from "@/lib/routes";
import { IconButtonLink } from "@/ui/icon-button-link";

export type CardProps = {
  stamp: Stamp;
  values: Record<string, number | string>;
};

const CONCENTRATION_LABELS: Record<Exclude<Concentration, "unknown">, string> = {
  parfum: "Parfum / Extrait de Parfum",
  eau_de_parfum: "Eau de Parfum",
  eau_de_toilette: "Eau de Toilette",
  eau_de_cologne: "Eau de Cologne",
  eau_fraiche: "Eau Fraîche",
  perfume_oil: "Perfume Oil / Attar",
  body_mist: "Body Mist / Body Spray",
};

export function getConcentration(stamp: Stamp) {
  const concentration = stamp.fragrance.concentration;

  return concentration === "unknown" ? null : CONCENTRATION_LABELS[concentration];
}

export function useFocusedHeading() {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return headingRef;
}

export function EditIconLink({ stamp }: { stamp: Stamp }) {
  return (
    <IconButtonLink href={`${EDITOR_ROUTE}/${stamp.id}`} label="Edit stamp">
      <svg viewBox="0 0 20 20" width="100%" height="100%" fill="currentColor" aria-hidden="true">
        <path d="M13.6 1.6a2.2 2.2 0 0 1 3.1 0l1.7 1.7a2.2 2.2 0 0 1 0 3.1L7.1 17.7a1.5 1.5 0 0 1-.7.4l-4.5 1.3a1 1 0 0 1-1.2-1.2l1.3-4.5c.1-.3.2-.5.4-.7L13.6 1.6Zm1.6 1.9-1.1 1.1 1.3 1.3 1.1-1.1-1.3-1.3ZM12.5 6.2l-8.6 8.6-.6 2 2-.6 8.6-8.6-1.4-1.4Z" />
      </svg>
    </IconButtonLink>
  );
}

export function BackLink() {
  return (
    <IconButtonLink href={COLLECTION_ROUTE} label="Back to collection">
      <svg viewBox="0 0 20 20" width="100%" height="100%" fill="currentColor" aria-hidden="true">
        <path d="M8.7 3.3a1 1 0 0 1 0 1.4L4.4 9H17a1 1 0 1 1 0 2H4.4l4.3 4.3a1 1 0 1 1-1.4 1.4l-6-6a1 1 0 0 1 0-1.4l6-6a1 1 0 0 1 1.4 0Z" />
      </svg>
    </IconButtonLink>
  );
}

type StampPictureProps = {
  stamp: Stamp;
  tilt: number;
};

export function StampPicture({ stamp, tilt }: StampPictureProps) {
  const style = { "--card-stamp-tilt": `${tilt}deg` } as CSSProperties;

  return (
    <span className="card-stamp" style={style}>
      <StampThumbnail stamp={stamp} />
    </span>
  );
}
