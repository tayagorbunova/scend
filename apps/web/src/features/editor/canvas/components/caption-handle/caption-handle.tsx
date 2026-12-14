import type { KonvaEventObject } from "konva/lib/Node";
import type { Vector2d } from "konva/lib/types";
import { Group, Rect } from "react-konva";
import {
  getFrameWindow,
  getCaptionEdgeRange,
  getCaptionRatio,
} from "../../../helpers/frame-layout";
import { useEditorActions } from "../../../state/editor-provider";
import type { StampEdge, StampFrame } from "../../../types/editor-state";

const GRIP = { width: 32, height: 8, hitWidth: 48, hitHeight: 16 };

const SELECTION_BLUE = "rgb(0, 161, 255)";

type CaptionHandleProps = {
  frame: StampFrame;
  edge: StampEdge;
  scale: number;
};

function setCursor(event: KonvaEventObject<MouseEvent>, cursor: string) {
  const stage = event.target.getStage();

  if (stage) {
    stage.container().style.cursor = cursor;
  }
}

export function CaptionHandle({ frame, edge, scale }: CaptionHandleProps) {
  const actions = useEditorActions();
  const frameWindow = getFrameWindow(frame, edge);
  const range = getCaptionEdgeRange(frame, edge);

  function keepOnTheEdge(position: Vector2d) {
    const y = Math.min(Math.max(position.y, range.min * scale), range.max * scale);

    return { x: frameWindow.x * scale, y };
  }

  function handleDragMove(event: KonvaEventObject<DragEvent>) {
    actions.setCaptionRatio(getCaptionRatio(frame, edge, event.target.y()));
  }

  return (
    <Group
      x={frameWindow.x}
      y={frameWindow.y + frameWindow.height}
      draggable
      dragBoundFunc={keepOnTheEdge}
      onDragMove={handleDragMove}
      onMouseEnter={(event) => setCursor(event, "ns-resize")}
      onMouseLeave={(event) => setCursor(event, "")}
    >
      <Rect
        x={(frameWindow.width - GRIP.hitWidth / scale) / 2}
        y={-GRIP.hitHeight / 2 / scale}
        width={GRIP.hitWidth / scale}
        height={GRIP.hitHeight / scale}
        fill="transparent"
      />
      <Rect
        x={(frameWindow.width - GRIP.width / scale) / 2}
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
