import type { KonvaEventObject } from "konva/lib/Node";
import type { Vector2d } from "konva/lib/types";
import { Group, Rect } from "react-konva";
import {
  getBorderWindow,
  getCaptionEdgeRange,
  getCaptionRatio,
} from "../../../helpers/border-layout";
import { useEditorActions } from "../../../state/editor-provider";
import type { StampBorder } from "../../../types/editor-state";

const GRIP = { width: 32, height: 8, hitWidth: 48, hitHeight: 16 };

// Konva Transformer's default anchor colour, so the grip matches the selection box.
const SELECTION_BLUE = "rgb(0, 161, 255)";

type CaptionHandleProps = {
  border: StampBorder;
  scale: number;
};

function setCursor(event: KonvaEventObject<MouseEvent>, cursor: string) {
  const stage = event.target.getStage();

  if (stage) {
    stage.container().style.cursor = cursor;
  }
}

export function CaptionHandle({ border, scale }: CaptionHandleProps) {
  const actions = useEditorActions();
  const borderWindow = getBorderWindow(border);
  const edge = getCaptionEdgeRange(border);

  function keepOnTheEdge(position: Vector2d) {
    const y = Math.min(Math.max(position.y, edge.min * scale), edge.max * scale);

    return { x: borderWindow.x * scale, y };
  }

  function handleDragMove(event: KonvaEventObject<DragEvent>) {
    actions.setCaptionRatio(getCaptionRatio(border, event.target.y()));
  }

  return (
    <Group
      x={borderWindow.x}
      y={borderWindow.y + borderWindow.height}
      draggable
      dragBoundFunc={keepOnTheEdge}
      onDragMove={handleDragMove}
      onMouseEnter={(event) => setCursor(event, "ns-resize")}
      onMouseLeave={(event) => setCursor(event, "")}
    >
      <Rect
        x={(borderWindow.width - GRIP.hitWidth / scale) / 2}
        y={-GRIP.hitHeight / 2 / scale}
        width={GRIP.hitWidth / scale}
        height={GRIP.hitHeight / scale}
        fill="transparent"
      />
      <Rect
        x={(borderWindow.width - GRIP.width / scale) / 2}
        y={-GRIP.height / 2 / scale}
        width={GRIP.width / scale}
        height={GRIP.height / scale}
        cornerRadius={GRIP.height / 2 / scale}
        fill="white"
        stroke={SELECTION_BLUE}
        strokeWidth={1 / scale}
      />
    </Group>
  );
}
