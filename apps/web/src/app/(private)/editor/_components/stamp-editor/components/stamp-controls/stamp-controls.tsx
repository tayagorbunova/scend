import type { ChangeEvent } from "react";
import { useStampEditorStore } from "../../store";

export default function StampControls() {
  const texts = useStampEditorStore((state) => state.stamp.texts);
  const hasImage = useStampEditorStore((state) => Boolean(state.stamp.image));
  const selection = useStampEditorStore((state) => state.selection);
  const backgroundColor = useStampEditorStore((state) => state.stamp.backgroundColor);
  const noise = useStampEditorStore((state) => state.stamp.noise);
  const setSelection = useStampEditorStore((state) => state.setSelection);
  const setBackgroundColor = useStampEditorStore((state) => state.setBackgroundColor);
  const setNoise = useStampEditorStore((state) => state.setNoise);

  function handleSelectionChange(event: ChangeEvent<HTMLSelectElement>) {
    const value = event.currentTarget.value;

    if (value === "") {
      setSelection(null);
      return;
    }

    if (value === "image") {
      setSelection({ kind: "image" });
      return;
    }

    setSelection({ kind: "text", id: value.slice("text:".length) });
  }

  return (
    <div>
      <div>
        <label>
          Selected object
          <select
            value={selection?.kind === "text" ? `text:${selection.id}` : (selection?.kind ?? "")}
            onChange={handleSelectionChange}
          >
            <option value="">None</option>
            {hasImage && <option value="image">Bottle</option>}
            {texts.map((text, index) => (
              <option key={text.id} value={`text:${text.id}`}>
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
            onChange={(event) => setBackgroundColor(event.currentTarget.value)}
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
            onChange={(event) => setNoise(event.currentTarget.valueAsNumber)}
          />
        </label>
      </div>
    </div>
  );
}
