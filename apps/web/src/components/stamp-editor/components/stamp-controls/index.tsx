import type { StampTextBlock } from "../../utils/types";

type StampControlsProps = {
  texts: StampTextBlock[];
  hasImage: boolean;
  selectedCanvasObjectId: string | null;
  onSelect: (id: string | null) => void;
  backgroundColor: string;
  noise: number;
  onBackgroundColorChange: (color: string) => void;
  onNoiseChange: (noise: number) => void;
};

export default function StampControls({
  texts,
  hasImage,
  selectedCanvasObjectId,
  onSelect,
  backgroundColor,
  noise,
  onBackgroundColorChange,
  onNoiseChange,
}: StampControlsProps) {
  return (
    <div>
      <div>
        <label>
          Selected object
          <select
            value={selectedCanvasObjectId ?? ""}
            onChange={(event) => onSelect(event.currentTarget.value || null)}
          >
            <option value="">None</option>
            {hasImage && <option value="bottle">Bottle</option>}
            {texts.map((text, index) => (
              <option key={text.id} value={text.id}>
                {text.text || `Empty text ${index + 1}`}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div>
        <label>
          Background color: {backgroundColor}
          <input
            type="color"
            value={backgroundColor}
            onChange={(event) => onBackgroundColorChange(event.currentTarget.value)}
          />
        </label>
      </div>
      <div>
        <label>
          Noise: {Math.round(noise * 100)}%
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={noise}
            aria-valuetext={`${Math.round(noise * 100)}%`}
            onChange={(event) => onNoiseChange(event.currentTarget.valueAsNumber)}
          />
        </label>
      </div>
    </div>
  );
}
