import { STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import { useId, type CSSProperties } from "react";
import {
  BackLink,
  EditIconLink,
  getConcentration,
  StampPicture,
  useFocusedHeading,
  type CardProps,
} from "./card-parts";
import "./fragrance-card.css";

export function AlbumCard({ stamp, values }: CardProps) {
  const headingRef = useFocusedHeading();
  const headingId = useId();
  const concentration = getConcentration(stamp);
  const style = {
    "--album-band-height": `${values.bandHeight}rem`,
    "--album-band-colour": `color-mix(in srgb, ${stamp.design.backgroundColor} ${values.tint}%, white)`,
    "--album-stamp-width": `${values.stampWidth}rem`,
    "--album-stamp-ratio": STAMP_HEIGHT / STAMP_WIDTH,
  } as CSSProperties;

  return (
    <article className="album-card" style={style} aria-labelledby={headingId}>
      <div className="album-card__band" />
      <div className="album-card__stamp">
        <StampPicture stamp={stamp} tilt={Number(values.stampTilt)} />
      </div>
      <header className="album-card__header">
        <h1 ref={headingRef} id={headingId} className="album-card__name" tabIndex={-1}>
          {stamp.fragrance.name}
        </h1>
        <p className="album-card__brand">
          {stamp.fragrance.brand.name}
          {concentration && <span> · {concentration}</span>}
        </p>
      </header>
      <nav className="album-card__nav" aria-label="Fragrance">
        <BackLink />
        <EditIconLink stamp={stamp} />
      </nav>
    </article>
  );
}
