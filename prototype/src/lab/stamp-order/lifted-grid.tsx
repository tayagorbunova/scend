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
  type Announcements,
  type DragEndEvent,
  type DragStartEvent,
  type DropAnimation,
  type ScreenReaderInstructions,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import { rectSortingStrategy, SortableContext, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Stamp } from "@scend/contracts";
import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
  type RefObject,
} from "react";
import { getStampLabel } from "@/features/collection/get-stamp-label";
import { getTiltDirection } from "@/features/collection/get-tilt-direction";
import { getSlotStyle } from "@/features/collection/stamp-grid";
import { StampThumbnail } from "@/features/collection/stamp-thumbnail";
import { useNearViewportMarker } from "@/features/collection/use-near-viewport-marker";
import gridStyles from "@/features/collection/stamp-grid.module.css";
import tiltStyles from "@/features/collection/stamp-tilt.module.css";
import { FRAGRANCE_ROUTE } from "@/lib/routes";
import type { Gesture } from "./order-states";
import { moveStamp } from "./use-save-order";
import type { OrderGridProps } from "./order-grid";
import "./stamp-order.css";

const STAMP_ID_ATTRIBUTE = "data-stamp-id";
const SLIDE_EASING = "cubic-bezier(0.2, 0, 0, 1)";

// Moving this far starts a mouse drag; anything less is a click.
const MOUSE_DRAG_DISTANCE_PX = 4;
// A finger may wobble this much during the hold before the page scrolls instead.
const TOUCH_TOLERANCE_PX = 6;
// How long a state waits for its stamps to settle before it plays its gesture.
const GESTURE_DELAY_MS = 500;
const GESTURE_STEP_MS = 30;

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

const SCREEN_READER_INSTRUCTIONS: ScreenReaderInstructions = {
  draggable: "To move this stamp, press Space. Then use the arrow keys to move it, Space to drop it, or Escape to cancel.",
};

function subscribeToReducedMotion(onChange: () => void) {
  const query = matchMedia(REDUCED_MOTION_QUERY);

  query.addEventListener("change", onChange);

  return () => query.removeEventListener("change", onChange);
}

function usePrefersReducedMotion() {
  return useSyncExternalStore(subscribeToReducedMotion, () => matchMedia(REDUCED_MOTION_QUERY).matches);
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function pressKey(target: EventTarget, code: string) {
  target.dispatchEvent(new KeyboardEvent("keydown", { code, key: code === "Space" ? " " : code, bubbles: true, cancelable: true }));
}

function moveMouse(target: EventTarget, type: string, x: number, y: number) {
  target.dispatchEvent(new window.MouseEvent(type, { clientX: x, clientY: y, button: 0, buttons: 1, bubbles: true }));
}

function getCentre(element: Element) {
  const rect = element.getBoundingClientRect();

  return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
}

// Plays a state's gesture with the same events a person makes, so dnd-kit draws the real thing.
async function playGesture(list: HTMLElement, gesture: Gesture, isCancelled: () => boolean) {
  const handles = [...list.querySelectorAll<HTMLElement>(".so-handle")];
  const first = handles[0];
  const target = handles[Math.min(2, handles.length - 1)];

  await wait(GESTURE_DELAY_MS);

  if (!first || !target || isCancelled()) {
    return;
  }

  if (gesture === "pointer-drag") {
    const from = getCentre(first);
    const to = getCentre(target);

    moveMouse(first, "mousedown", from.x, from.y);

    for (let step = 1; step <= 10 && !isCancelled(); step += 1) {
      moveMouse(document, "mousemove", from.x + ((to.x - from.x) * step) / 10, from.y + ((to.y - from.y) * step) / 10);
      await wait(GESTURE_STEP_MS);
    }

    return;
  }

  first.focus();
  pressKey(first, "Space");
  await wait(GESTURE_STEP_MS * 10);
  pressKey(document.activeElement ?? document, "ArrowRight");
}

// The lab's flip bar switches states with the arrow keys; while a stamp is held, those keys move the stamp instead.
function useKeysKeptFromFlipBar(isDragging: boolean) {
  useEffect(() => {
    if (!isDragging) {
      return;
    }

    function keepKey(event: KeyboardEvent) {
      if (event.key.startsWith("Arrow")) {
        event.preventDefault();
      }
    }

    window.addEventListener("keydown", keepKey, { capture: true });

    return () => window.removeEventListener("keydown", keepKey, { capture: true });
  }, [isDragging]);
}

function useGesture(listRef: RefObject<HTMLUListElement | null>, gesture: Gesture | null) {
  useEffect(() => {
    const list = listRef.current;
    let isCancelled = false;

    if (list && gesture) {
      void playGesture(list, gesture, () => isCancelled);
    }

    return () => {
      isCancelled = true;
    };
  }, [listRef, gesture]);
}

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
    transition: slideMs > 0 ? { duration: slideMs, easing: SLIDE_EASING } : null,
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
      {/* dnd-kit makes the handle a "button"; it stays a link, and the instructions say how to move it. */}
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
        role={undefined}
        aria-roledescription={undefined}
        aria-pressed={undefined}
      >
        <StampThumbnail stamp={stamp} />
      </Link>
    </li>
  );
}

// dnd-kit's drag: the stamp lifts off the page, straightens out of its hover tilt and follows the pointer, and the others
// slide aside.
export function LiftedGrid({ stamps: saved, values, gesture, onMoveStart, onOrder }: OrderGridProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const slideMs = prefersReducedMotion ? 0 : Number(values.slide);
  const listRef = useRef<HTMLUListElement>(null);
  const [activeId, setActiveId] = useState<Stamp["id"] | null>(null);
  // A stamp held from the keyboard shows the focus ring while it moves, since its link stays behind.
  const [isKeyboardDrag, setIsKeyboardDrag] = useState(false);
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

  useGesture(listRef, gesture);
  useKeysKeptFromFlipBar(activeId !== null);

  const active = stamps.find((stamp) => stamp.id === activeId);

  function describe(id: UniqueIdentifier) {
    const stamp = stamps.find((candidate) => candidate.id === id);

    return stamp ? getStampLabel(stamp.design) : "The stamp";
  }

  function getPlace(id: UniqueIdentifier) {
    return `${stamps.findIndex((stamp) => stamp.id === id) + 1} of ${stamps.length}`;
  }

  const announcements: Announcements = {
    onDragStart: ({ active }) => `Picked up ${describe(active.id)}. It’s number ${getPlace(active.id)}.`,
    onDragOver: ({ active, over }) => (over ? `${describe(active.id)} is now number ${getPlace(over.id)}.` : undefined),
    onDragEnd: ({ active, over }) =>
      over ? `${describe(active.id)} dropped at number ${getPlace(over.id)}.` : `${describe(active.id)} put back.`,
    onDragCancel: ({ active }) => `Moving ${describe(active.id)} cancelled. It’s back at number ${getPlace(active.id)}.`,
  };

  const dropAnimation: DropAnimation | null = prefersReducedMotion
    ? null
    : {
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
    setIsKeyboardDrag(event.activatorEvent instanceof KeyboardEvent);
    onMoveStart();
  }

  function stopDragging() {
    setRestingId(activeId);
    setActiveId(null);
    // The click comes right after the release, before this runs.
    setTimeout(() => {
      justDragged.current = false;
    });
  }

  async function handleDragEnd(event: DragEndEvent) {
    stopDragging();

    if (!event.over || event.over.id === event.active.id) {
      return;
    }

    const toIndex = stamps.findIndex((stamp) => stamp.id === event.over!.id);
    const ordered = moveStamp(stamps, String(event.active.id), toIndex);

    setDropped(ordered);

    if (!(await onOrder(ordered, stamps))) {
      setDropped(null);
    }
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
        accessibility={{ announcements, screenReaderInstructions: SCREEN_READER_INSTRUCTIONS }}
        onDragStart={handleDragStart}
        onDragEnd={(event) => void handleDragEnd(event)}
        onDragCancel={stopDragging}
      >
        <SortableContext items={stamps.map((stamp) => stamp.id)} strategy={rectSortingStrategy}>
          <ul ref={listRef} className={gridStyles.grid}>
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
            <div className="so-lifted-frame" data-keyboard={isKeyboardDrag}>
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
