import type Konva from "konva";
import type { KonvaEventObject } from "konva/lib/Node";
import { useEffect, useRef, useState, type RefObject } from "react";
import { flushSync } from "react-dom";
import { useIsGridShown } from "../../../hooks/use-is-grid-shown";
import {
  findAlignment,
  getSnapShift,
  hasAlignment,
  type Alignment,
  type ItemBox,
} from "../../helpers/alignment";
import { MOVE_STEP } from "./get-keyboard-command";
import { getVisibleBox } from "./get-visible-box";

const KEYBOARD_GUIDE_MS = 1500;

type AlignmentGuide = { alignment: Alignment; via: "drag" | "keyboard" };

type AlignmentGuideOptions = {
  stampRef: RefObject<Konva.Group | null>;
  itemNodeIds: string[];
  centre: { x: number; y: number };
  contentScale: number;
};

export function useAlignmentGuide({
  stampRef,
  itemNodeIds,
  centre,
  contentScale,
}: AlignmentGuideOptions) {
  const isGridShown = useIsGridShown();
  const [guide, setGuide] = useState<AlignmentGuide | null>(null);
  const hideTimerRef = useRef<number>(undefined);

  function getOtherBoxes(node: Konva.Node, stamp: Konva.Group): ItemBox[] {
    return itemNodeIds.flatMap((nodeId) => {
      const other = stamp.findOne(`#${nodeId}`);

      return other && other !== node && other.isVisible()
        ? [{ nodeId, box: getVisibleBox(other, stamp) }]
        : [];
    });
  }

  function findNodeAlignment(node: Konva.Node, stamp: Konva.Group) {
    return findAlignment(
      getVisibleBox(node, stamp),
      getOtherBoxes(node, stamp),
      centre,
      (MOVE_STEP / 2) * contentScale,
    );
  }

  function showGuide(next: AlignmentGuide | null) {
    window.clearTimeout(hideTimerRef.current);
    setGuide(next);
  }

  function hideGuide() {
    showGuide(null);
  }

  function handleDragMove(event: KonvaEventObject<DragEvent>) {
    const node = event.target;
    const stamp = stampRef.current;

    if (!isGridShown || !stamp || !itemNodeIds.includes(node.id())) {
      return;
    }

    const canvasScale = event.currentTarget.scaleX();
    const shift = getSnapShift(
      getVisibleBox(node, stamp),
      getOtherBoxes(node, stamp),
      centre,
      canvasScale,
    );
    const position = node.absolutePosition();

    node.absolutePosition({
      x: position.x + shift.x * canvasScale,
      y: position.y + shift.y * canvasScale,
    });
    showGuide({ alignment: findNodeAlignment(node, stamp), via: "drag" });
  }

  function moveWithGuide(nodeId: string, move: () => void) {
    if (!isGridShown) {
      move();

      return;
    }

    flushSync(move);

    const stamp = stampRef.current;
    const node = stamp?.findOne(`#${nodeId}`);

    if (!stamp || !node) {
      hideGuide();

      return;
    }

    showGuide({ alignment: findNodeAlignment(node, stamp), via: "keyboard" });
    hideTimerRef.current = window.setTimeout(hideGuide, KEYBOARD_GUIDE_MS);
  }

  useEffect(() => {
    return () => {
      window.clearTimeout(hideTimerRef.current);
    };
  }, []);

  return {
    guide: isGridShown && guide && hasAlignment(guide.alignment) ? guide : null,
    handleDragMove,
    hideGuide,
    moveWithGuide,
  };
}
