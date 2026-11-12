import { useId, useState, type CSSProperties } from "react";
import { StampThumbnail } from "@/features/collection/stamp-thumbnail";
import { DraftGrid, type VersionProps } from "./parts";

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

// On hover each stamp shifts its own small way, as if the envelope was nudged.
const HOVER_X = [-3, 2, -2, 3, -1, 2];
const HOVER_Y = [-4, -6, -3, -5, -4, -6];
const HOVER_ROTATION = [-3, 2, 3, -2, 2, -3];

function getStampStyle(index: number, count: number) {
  const step = count > 1 ? (SCATTER_RIGHT - SCATTER_LEFT) / (count - 1) : 0;
  const x = count > 1 ? SCATTER_LEFT + index * step : (SCATTER_LEFT + SCATTER_RIGHT) / 2;

  return {
    "--i": index,
    "--x": `${x}%`,
    "--y": `${SCATTER_Y[index]}%`,
    "--r": `${SCATTER_ROTATION[index]}deg`,
    "--hover-x": `${HOVER_X[index]}px`,
    "--hover-y": `${HOVER_Y[index]}px`,
    "--hover-r": `${HOVER_ROTATION[index]}deg`,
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

export function Sealed({ drafts, values, isOpen, onToggle, savedGrid, preview = null }: VersionProps) {
  // After a close by click the pointer is still over the envelope; skip the hover lift until it leaves, so closing keeps the fold.
  const [isJustClosed, setJustClosed] = useState(false);
  const stamps = drafts.slice(0, MAX_PREVIEW_STAMPS);
  const style = {
    "--ge-flap-time": `${values.openTime}ms`,
    "--ge-alpha": values.whiteness,
    "--ge-blur": `${values.blur}px`,
    "--ge-width": `${values.width}rem`,
  } as CSSProperties;

  if (drafts.length === 0) {
    return savedGrid;
  }

  return (
    <div className="ge" data-open={isOpen} data-just-closed={isJustClosed} style={style}>
      <div className="ge-shelf">
        <button
          type="button"
          className="ge-button"
          data-preview={preview ?? undefined}
          aria-expanded={isOpen}
          onClick={() => {
            setJustClosed(isOpen);
            onToggle();
          }}
          onPointerLeave={() => setJustClosed(false)}
        >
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
          <span className="ge-label">
            Drafts {drafts.length}
          </span>
        </button>
      </div>
      {isOpen ? <DraftGrid drafts={drafts} /> : savedGrid}
    </div>
  );
}
