"use client";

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
import {
  rectSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Stamp } from "@scend/contracts";
import {
  useId,
  useRef,
  useState,
  type CSSProperties,
  type DragEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";
import { StampThumbnail } from "@/components/stamp-thumbnail/stamp-thumbnail";
import { getTiltDirection } from "@/lib/get-tilt-direction";
import { Message } from "@/ui/message";
import { useHoverPausedAfterNavigation } from "../../hooks/use-hover-paused-after-navigation";
import { StampLink } from "../stamp-link/stamp-link";
import { getOrderAnnouncements, SCREEN_READER_INSTRUCTIONS } from "./get-order-announcements";
import { usePrefersReducedMotion } from "./use-prefers-reduced-motion";
import columnStyles from "../../styles/stamp-columns.module.css";
import tiltStyles from "../../styles/stamp-tilt.module.css";
import styles from "./sortable-stamp-grid.module.css";

const SLIDE_MS = 260;
const SLIDE_EASING = "cubic-bezier(0.2, 0, 0, 1)";
const LIFT_SCALE = 1.08;
const GAP_OPACITY = 0.2;
const MOUSE_DRAG_DISTANCE_PX = 4;
const TOUCH_HOLD_MS = 300;
const TOUCH_TOLERANCE_PX = 6;
const LIFTED_ATTRIBUTE = "data-lifted";
const STAMP_ID_ATTRIBUTE = "data-stamp-id";

const GRID_STYLE = {
  "--sortable-gap-opacity": GAP_OPACITY,
  "--sortable-lift-scale": LIFT_SCALE,
} as CSSProperties;

const KEYBOARD_CODES = { start: ["Space"], cancel: ["Escape"], end: ["Space", "Enter"] };

type SortableStampGridProps = {
  stamps: Stamp[];
  saveError: string | null;
  isSaving: boolean;
  onMoveStart: () => void;
  onMove: (stampId: Stamp["id"], ordered: Stamp[]) => void;
};

type SortableStampProps = {
  stamp: Stamp;
  index: number;
  isHoverPaused: boolean;
  isDisabled: boolean;
  slideMs: number;
  onClick: (event: MouseEvent<HTMLAnchorElement>) => void;
};

function preventNativeDrag(event: DragEvent) {
  event.preventDefault();
}

function SortableStamp({
  stamp,
  index,
  isHoverPaused,
  isDisabled,
  slideMs,
  onClick,
}: SortableStampProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: stamp.id,
    disabled: isDisabled,
    transition: slideMs > 0 ? { duration: slideMs, easing: SLIDE_EASING } : null,
  });

  return (
    <li
      ref={setNodeRef}
      className={`${columnStyles.item} ${styles.item}`}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      data-gap={isDragging}
      {...{ [STAMP_ID_ATTRIBUTE]: stamp.id }}
    >
      {/* dnd-kit makes its handle a "button"; the stamp stays a link that the instructions describe. */}
      <StampLink
        stamp={stamp}
        index={index}
        isHoverPaused={isHoverPaused}
        className={styles.handle}
        draggable={false}
        onDragStart={preventNativeDrag}
        onClick={onClick}
        {...attributes}
        {...listeners}
        role={undefined}
        aria-roledescription={undefined}
        aria-pressed={undefined}
        aria-disabled={undefined}
      />
    </li>
  );
}

function placeDropped(stamps: Stamp[], event: DragEndEvent) {
  const toIndex = stamps.findIndex((stamp) => stamp.id === event.over?.id);
  const rest = stamps.filter((stamp) => stamp.id !== event.active.id);
  const moving = stamps.find((stamp) => stamp.id === event.active.id);

  if (!moving || toIndex === -1 || event.over?.id === event.active.id) {
    return null;
  }

  return [...rest.slice(0, toIndex), moving, ...rest.slice(toIndex)];
}

export function SortableStampGrid({
  stamps,
  saveError,
  isSaving,
  onMoveStart,
  onMove,
}: SortableStampGridProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  // dnd-kit's own ids count up separately on the server and in the browser, so the instructions' id must come from React.
  const dndId = useId();
  const isHoverPausedAfterNavigation = useHoverPausedAfterNavigation();
  const slideMs = prefersReducedMotion ? 0 : SLIDE_MS;
  const [drag, setDrag] = useState<{ id: Stamp["id"]; isKeyboard: boolean } | null>(null);
  const [restingId, setRestingId] = useState<Stamp["id"] | null>(null);
  const justDragged = useRef(false);
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: MOUSE_DRAG_DISTANCE_PX } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: TOUCH_HOLD_MS, tolerance: TOUCH_TOLERANCE_PX },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
      keyboardCodes: KEYBOARD_CODES,
    }),
  );
  const active = stamps.find((stamp) => stamp.id === drag?.id);

  const dropAnimation: DropAnimation | null = prefersReducedMotion
    ? null
    : {
        duration: SLIDE_MS,
        easing: SLIDE_EASING,
        sideEffects: (parameters) => {
          parameters.dragOverlay.node
            .querySelector(`[${LIFTED_ATTRIBUTE}]`)
            ?.animate([{}, { scale: "1" }], {
              duration: SLIDE_MS,
              easing: SLIDE_EASING,
              fill: "forwards",
            });

          return defaultDropAnimationSideEffects({
            styles: { active: { opacity: String(GAP_OPACITY) } },
          })(parameters);
        },
      };

  function handleDragStart(event: DragStartEvent) {
    justDragged.current = true;
    setDrag({
      id: String(event.active.id),
      isKeyboard: event.activatorEvent instanceof KeyboardEvent,
    });
    onMoveStart();
  }

  function stopDragging() {
    setRestingId(drag?.id ?? null);
    setDrag(null);
    // The click comes right after the release, before this runs.
    setTimeout(() => {
      justDragged.current = false;
    });
  }

  function handleDragEnd(event: DragEndEvent) {
    stopDragging();

    const ordered = placeDropped(stamps, event);

    if (ordered) {
      onMove(String(event.active.id), ordered);
    }
  }

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (justDragged.current) {
      event.preventDefault();
    }
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const target = event.target as Element;

    if (restingId && !target.closest(`[${STAMP_ID_ATTRIBUTE}="${restingId}"]`)) {
      setRestingId(null);
    }
  }

  let notice = null;
  let lifted = null;

  if (saveError) {
    notice = <Message kind="alert">{saveError}</Message>;
  }

  if (active) {
    // dnd-kit lands the drop on its first child's box, so the lift's scale goes on the one inside.
    lifted = (
      <div className={styles.liftedFrame} data-keyboard={drag?.isKeyboard}>
        <div className={styles.lifted} {...{ [LIFTED_ATTRIBUTE]: true }}>
          <div className={tiltStyles.straighten} data-tilt={getTiltDirection(active.id)}>
            <StampThumbnail stamp={active} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.root} style={GRID_STYLE} onPointerMove={handlePointerMove}>
      {notice}
      <DndContext
        id={dndId}
        sensors={sensors}
        collisionDetection={closestCenter}
        accessibility={{
          announcements: getOrderAnnouncements(stamps),
          screenReaderInstructions: SCREEN_READER_INSTRUCTIONS,
        }}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={stopDragging}
      >
        <SortableContext items={stamps.map((stamp) => stamp.id)} strategy={rectSortingStrategy}>
          <ul className={columnStyles.grid}>
            {stamps.map((stamp, index) => (
              <SortableStamp
                key={stamp.id}
                stamp={stamp}
                index={index}
                isHoverPaused={
                  isHoverPausedAfterNavigation || drag !== null || stamp.id === restingId
                }
                isDisabled={isSaving}
                slideMs={slideMs}
                onClick={handleClick}
              />
            ))}
          </ul>
        </SortableContext>
        <DragOverlay dropAnimation={dropAnimation}>{lifted}</DragOverlay>
      </DndContext>
    </div>
  );
}
