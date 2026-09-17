import type { StampImage, StampTextBlock } from "../types";

type Options = {
  editingText: boolean;
  isImageReady: boolean;
  texts: StampTextBlock[];
  selectedCanvasObjectId: string | null;
  setSelectedCanvasObjectId: (id: string | null) => void;
  selectedText: StampTextBlock | undefined;
  startEditing: (text: StampTextBlock) => void;
  updateText: (id: string, changes: Partial<Omit<StampTextBlock, "id">>) => void;
  deleteSelectedText: () => void;
  setImageTransform: (
    updater: (current: StampImage) => Pick<StampImage, "scaleX" | "scaleY" | "rotation">,
  ) => void;
  setImagePosition: (updater: (current: StampImage) => Pick<StampImage, "x" | "y">) => void;
  imageWidth: number;
};

export function handleEditorKeyboardControls(
  event: React.KeyboardEvent<HTMLDivElement>,
  options: Options,
) {
  if (options.editingText) return;

  if (event.metaKey || event.ctrlKey || event.altKey) return;

  if (event.key === "Tab") {
    const objectIds = [
      ...(options.isImageReady ? ["bottle"] : []),
      ...options.texts.map((item) => item.id),
    ];
    const currentIndex = options.selectedCanvasObjectId
      ? objectIds.indexOf(options.selectedCanvasObjectId)
      : -1;
    const nextIndex =
      currentIndex === -1
        ? event.shiftKey
          ? objectIds.length - 1
          : 0
        : currentIndex + (event.shiftKey ? -1 : 1);
    const nextId = objectIds[nextIndex];
    if (nextId !== undefined) {
      event.preventDefault();
      options.setSelectedCanvasObjectId(nextId);
    }
    return;
  }

  if (!options.selectedCanvasObjectId) return;

  if (event.key === "Escape") {
    options.setSelectedCanvasObjectId(null);
    return;
  }

  if (options.selectedText) {
    if (event.key === "Enter") {
      event.preventDefault();
      options.startEditing(options.selectedText);
      return;
    }

    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-5, 0],
      ArrowRight: [5, 0],
      ArrowUp: [0, -5],
      ArrowDown: [0, 5],
    };

    const move = moves[event.key];

    if (move) {
      event.preventDefault();
      options.updateText(options.selectedText.id, {
        x: options.selectedText.x + move[0],
        y: options.selectedText.y + move[1],
      });
    } else if (event.code === "BracketLeft" || event.code === "BracketRight") {
      event.preventDefault();
      options.updateText(options.selectedText.id, {
        rotation: options.selectedText.rotation + (event.code === "BracketLeft" ? -5 : 5),
      });
    } else if (["+", "=", "-"].includes(event.key)) {
      event.preventDefault();
      const scale = Math.max(
        0.25,
        options.selectedText.scaleX * (event.key === "-" ? 1 / 1.05 : 1.05),
      );
      options.updateText(options.selectedText.id, { scaleX: scale, scaleY: scale });
    } else if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      options.deleteSelectedText();
    }
    return;
  }
  if (!options.isImageReady || options.selectedCanvasObjectId !== "bottle") return;
  const rotationStep = event.code === "BracketLeft" ? -5 : event.code === "BracketRight" ? 5 : 0;
  if (rotationStep || ["+", "=", "-"].includes(event.key)) {
    event.preventDefault();
    if (!rotationStep && (!Number.isFinite(options.imageWidth) || options.imageWidth <= 0)) return;
    options.setImageTransform((current) => {
      if (rotationStep) {
        return { ...current, rotation: current.rotation + rotationStep };
      }
      const scale = Math.max(
        20 / options.imageWidth,
        current.scaleX * (event.key === "-" ? 1 / 1.05 : 1.05),
      );
      return { ...current, scaleX: scale, scaleY: scale };
    });
    return;
  }
  const steps: Record<string, { x: number; y: number }> = {
    ArrowLeft: { x: -5, y: 0 },
    ArrowRight: { x: 5, y: 0 },
    ArrowUp: { x: 0, y: -5 },
    ArrowDown: { x: 0, y: 5 },
  };
  const step = steps[event.key];
  if (!options.isImageReady || !step) return;

  event.preventDefault();
  options.setImagePosition((current) => ({ x: current.x + step.x, y: current.y + step.y }));
}
