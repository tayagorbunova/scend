import {
  closestCenter,
  defaultDropAnimationSideEffects,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
  type DropAnimation,
} from "@dnd-kit/core";
import { rectSortingStrategy, SortableContext, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Stamp } from "@scend/contracts";
import Link from "next/link";
import { useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from "react";
import { getTiltDirection } from "@/features/collection/get-tilt-direction";
import { getSlotStyle } from "@/features/collection/stamp-grid";
import { StampThumbnail } from "@/features/collection/stamp-thumbnail";
import { useNearViewportMarker } from "@/features/collection/use-near-viewport-marker";
import gridStyles from "@/features/collection/stamp-grid.module.css";
import tiltStyles from "@/features/collection/stamp-tilt.module.css";
import { FRAGRANCE_ROUTE } from "@/lib/routes";
import { moveStamp } from "./use-save-order";
import type { OrderGridProps } from "./order-grid";
import "./stamp-order.css";

const STAMP_ID_ATTRIBUTE = "data-stamp-id";
const SLIDE_EASING = "cubic-bezier(0.2, 0, 0, 1)";

// Moving this far starts a mouse drag; anything less is a click.
const MOUSE_DRAG_DISTANCE_PX = 4;
// A finger may wobble this much during the hold before the page scrolls instead.
const TOUCH_TOLERANCE_PX = 6;

type SortableStampProps = {
  stamp: Stamp;
  index: number;
  slideMs: number;
  isHoverPaused: boolean;
  onClick: (event: MouseEvent<HTMLAnchorElement>) => void;
};

function SortableStamp({ stamp, index, slideMs, isHoverPaused, onClick }: SortableStampProps) {
  const markNearViewport = useNearViewportMarker();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: stamp.id,
    transition: { duration: slideMs, easing: SLIDE_EASING },
  });
  const style = { ...getSlotStyle(index), transform: CSS.Translate.toString(transform), transition } as CSSProperties;

  return (
    <li
      ref={setNodeRef}
      className={`${gridStyles.item} so-item`}
      style={style}
      data-gap={isDragging}
      {...{ [STAMP_ID_ATTRIBUTE]: stamp.id }}
    >
      <Link
        ref={markNearViewport}
        href={`${FRAGRANCE_ROUTE}/${stamp.id}`}
        draggable={false}
        className={`${gridStyles.link} ${tiltStyles.tilt} so-handle`}
        style={{ "--collection-stamp-name": `collection-stamp-${stamp.id}` } as CSSProperties}
        data-tilt={getTiltDirection(stamp.id)}
        data-hover-paused={isHoverPaused}
        onClick={onClick}
        {...attributes}
        {...listeners}
      >
        <StampThumbnail stamp={stamp} />
      </Link>
    </li>
  );
}

// dnd-kit's drag: the stamp lifts off the page, straightens out of its hover tilt and follows the pointer, and the others
// slide aside.
export function LiftedGrid({ stamps: saved, values, onOrder }: OrderGridProps) {
  const slideMs = Number(values.slide);
  const [activeId, setActiveId] = useState<Stamp["id"] | null>(null);
  // The stamp that just landed stays straight under the pointer until the pointer leaves it.
  const [restingId, setRestingId] = useState<Stamp["id"] | null>(null);
  // The click that ends a drag mustn't open the stamp.
  const justDragged = useRef(false);
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: MOUSE_DRAG_DISTANCE_PX } }),
    useSensor(TouchSensor, { activationConstraint: { delay: Number(values.hold), tolerance: TOUCH_TOLERANCE_PX } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
      keyboardCodes: { start: ["Space"], cancel: ["Escape"], end: ["Space", "Enter"] },
    }),
  );
  // A dropped order stays on screen until the saved order arrives, so the grid never flicks back for a moment.
  const [dropped, setDropped] = useState<Stamp[] | null>(null);
  const [previousSaved, setPreviousSaved] = useState(saved);
  const stamps = dropped ?? saved;

  if (saved !== previousSaved) {
    setPreviousSaved(saved);
    setDropped(null);
  }

  const active = stamps.find((stamp) => stamp.id === activeId);

  const dropAnimation: DropAnimation = {
    duration: slideMs,
    easing: SLIDE_EASING,
    sideEffects: (parameters) => {
      parameters.dragOverlay.node
        .querySelector(".so-lifted")
        ?.animate([{}, { scale: "1", rotate: "0deg" }], { duration: slideMs, easing: SLIDE_EASING, fill: "forwards" });

      // The stamp's own place stays faded until the lifted one lands in it.
      return defaultDropAnimationSideEffects({ styles: { active: { opacity: String(values.gap) } } })(parameters);
    },
  };

  function handleDragStart(event: DragStartEvent) {
    justDragged.current = true;
    setActiveId(String(event.active.id));
  }

  function stopDragging() {
    setRestingId(activeId);
    setActiveId(null);
    // The click comes right after the release, before this runs.
    setTimeout(() => {
      justDragged.current = false;
    });
  }

  function handleDragEnd(event: DragEndEvent) {
    stopDragging();

    if (!event.over || event.over.id === event.active.id) {
      return;
    }

    const toIndex = stamps.findIndex((stamp) => stamp.id === event.over!.id);

    const ordered = moveStamp(stamps, String(event.active.id), toIndex);

    setDropped(ordered);
    onOrder(ordered, stamps);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (restingId && !(event.target as Element).closest(`[${STAMP_ID_ATTRIBUTE}="${restingId}"]`)) {
      setRestingId(null);
    }
  }

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (justDragged.current) {
      event.preventDefault();
    }
  }

  return (
    <div
      className="so-root"
      data-dragging={activeId !== null}
      style={{ "--so-gap-opacity": values.gap } as CSSProperties}
      onPointerMove={handlePointerMove}
    >
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={stopDragging}
      >
        <SortableContext items={stamps.map((stamp) => stamp.id)} strategy={rectSortingStrategy}>
          <ul className={gridStyles.grid}>
            {stamps.map((stamp, index) => (
              <SortableStamp
                key={stamp.id}
                stamp={stamp}
                index={index}
                slideMs={slideMs}
                isHoverPaused={stamp.id === restingId}
                onClick={handleClick}
              />
            ))}
          </ul>
        </SortableContext>
        <DragOverlay dropAnimation={dropAnimation}>
          {active ? (
            // dnd-kit lands the drop on its first child's box, so the lift's scale goes on the inner one.
            <div className="so-lifted-frame">
              <div
                className="so-lifted"
                style={
                  {
                    scale: String(values.lift),
                    "--tilt-direction": getTiltDirection(active.id) === "left" ? -1 : 1,
                    "--so-straighten": `${values.straighten}ms`,
                  } as CSSProperties
                }
              >
                <StampThumbnail stamp={active} />
              </div>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
