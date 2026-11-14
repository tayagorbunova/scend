import type { Stamp } from "@scend/contracts";
import { useId, type CSSProperties, type ReactNode } from "react";
import { StampThumbnail } from "@/features/collection/stamp-thumbnail";
import "./envelope.css";

// Body is 240×165; the frame reserves 100 above it for the opened flap.
const VIEW_BOX = "0 -100 240 265";
const BODY = "M3 0 H237 Q240 0 240 3 V162 Q240 165 237 165 H3 Q0 165 0 162 V3 Q0 0 3 0 Z";
const WING_LEFT = "M0 0 L46 48 C52 55 56 60 56 68 V82 C56 90 53 95 47 99 L0 165 Z";
const WING_RIGHT = "M240 0 L194 48 C188 55 184 60 184 68 V82 C184 90 187 95 193 99 L240 165 Z";
const BOTTOM = "M0 165 L52 72 C57 64 63 60 72 60 H168 C177 60 183 64 188 72 L240 165 Z";
// Steeper than the wings and reaching past the bottom flap, so the closed flap leaves no gap.
const FLAP = "M0 0 L70 88 C86 102 154 102 170 88 L240 0 Z";

const MAX_PREVIEW_STAMPS = 6;

// Uneven heights and angles, one per stamp.
const SCATTER_Y = [26, 19, 28, 22, 30, 24];
const SCATTER_ROTATION = [-13, 9, -4, 6, -9, 12];
const SCATTER_LEFT = 13;
const SCATTER_RIGHT = 59;


function getStampStyle(index: number, count: number) {
  const step = count > 1 ? (SCATTER_RIGHT - SCATTER_LEFT) / (count - 1) : 0;
  const x = count > 1 ? SCATTER_LEFT + index * step : (SCATTER_LEFT + SCATTER_RIGHT) / 2;

  return {
    "--i": index,
    "--x": `${x}%`,
    "--y": `${SCATTER_Y[index]}%`,
    // Fewer stamps lie straighter, as in the app.
    "--r": `${(SCATTER_ROTATION[index]! * count) / SCATTER_ROTATION.length}deg`,
  } as CSSProperties;
}

// Paper in front of the stamps blurs what's behind it, so they come into focus where the flap lifts away.
function Frosted({ path }: { path: string }) {
  const clipId = useId();

  return (
    <span className="ge-frost">
      <svg className="ge-clip" aria-hidden="true">
        <clipPath id={clipId} clipPathUnits="objectBoundingBox">
          <path d={path} transform="scale(0.0041667 0.0037736) translate(0 100)" />
        </clipPath>
      </svg>
      <span className="ge-frost-paper" style={{ clipPath: `url(#${CSS.escape(clipId)})` }} />
      <svg className="ge-layer" viewBox={VIEW_BOX} aria-hidden="true">
        <path className="ge-sheet ge-frost-edge" d={path} />
      </svg>
    </span>
  );
}

export type EnvelopeProps = {
  stamps: Stamp[];
  label: ReactNode;
  isOpen: boolean;
  onToggle: () => void;
  // Unique per envelope on a shelf, so view transitions don't see duplicate names.
  name?: string;
  // A colour mixed into the paper; without one the paper stays white.
  tint?: string;
};

// The glassine's whiteness and blur, and how long the flap takes to open.
export const ENVELOPE_STYLE = { "--ge-flap-time": "400ms", "--ge-alpha": 0.3, "--ge-blur": "1px" } as CSSProperties;

export function EnvelopeFrame({ stamps: allStamps }: { stamps: Stamp[] }) {
  const stamps = allStamps.slice(0, MAX_PREVIEW_STAMPS);

  return (
    <span className="ge-frame">
      <span className="ge-envelope">
        <svg className="ge-layer" viewBox={VIEW_BOX} aria-hidden="true">
          <path className="ge-sheet" d={BODY} />
        </svg>
        <span className="ge-stamps" aria-hidden="true">
          {stamps.map((stamp, index) => (
            <span key={stamp.id} className="ge-stamp" style={getStampStyle(index, stamps.length)}>
              <StampThumbnail stamp={stamp} />
            </span>
          ))}
        </span>
        <Frosted path={WING_LEFT} />
        <Frosted path={WING_RIGHT} />
        <Frosted path={BOTTOM} />
        <span className="ge-flap">
          <Frosted path={FLAP} />
        </span>
        <svg className="ge-layer ge-focus-outline" viewBox={VIEW_BOX} aria-hidden="true">
          <path d={BODY} />
        </svg>
      </span>
    </span>
  );
}

export function Envelope({ stamps: allStamps, label, isOpen, onToggle, name = "drafts", tint }: EnvelopeProps) {
  const style = { ...ENVELOPE_STYLE, "--ge-vt-name": `envelope-${name}`, "--ge-tint": tint } as CSSProperties;

  return (
    <div className="ge" data-open={isOpen} style={style}>
      <button
        type="button"
        className="ge-button"
        aria-expanded={isOpen}
        onClick={onToggle}
      >
        <EnvelopeFrame stamps={allStamps} />
        <span className="ge-label">{label}</span>
      </button>
    </div>
  );
}
