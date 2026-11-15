import { useLayoutEffect, useState, type CSSProperties, type RefObject } from "react";

export type FolderShape = {
  lift: number;
  radius: number;
  slant: number;
  foot: number;
  pad: number;
  everyTab: boolean;
  drop: number;
};

type TabBox = { id: string; left: number; right: number; top: number };
type ListBox = { width: number; height: number; tabs: TabBox[] };

function useListBox(listRef: RefObject<HTMLElement | null>) {
  const [box, setBox] = useState<ListBox | null>(null);

  useLayoutEffect(() => {
    const list = listRef.current;

    if (!list) {
      return;
    }

    const tabs = [...list.querySelectorAll<HTMLElement>("[data-tab-id]")];

    const measure = () => {
      const origin = list.getBoundingClientRect();

      setBox({
        width: origin.width,
        height: origin.height,
        tabs: tabs.map((tab) => {
          const rect = tab.getBoundingClientRect();

          return { id: tab.dataset.tabId!, left: rect.left - origin.left, right: rect.right - origin.left, top: rect.top - origin.top };
        }),
      });
    };

    const observer = new ResizeObserver(measure);

    measure();
    observer.observe(list);
    tabs.forEach((tab) => observer.observe(tab));

    return () => observer.disconnect();
  }, [listRef]);

  return box;
}

// One folder tab from the baseline up and back: a foot curving off the baseline, a side (slanted by `slant`), rounded top corners.
// Every tab uses the same commands, so the path's `d` can transition from one tab to another.
function folderTab(tab: TabBox, top: number, base: number, shape: FolderShape) {
  const x0 = tab.left - shape.pad;
  const x1 = tab.right + shape.pad;
  const { radius: r, slant: s, foot: f } = shape;
  const height = base - top;
  const along = (offset: number) => (s * offset) / height;

  return [
    `L ${x0 - f} ${base}`,
    `Q ${x0} ${base} ${x0 + along(f)} ${base - f}`,
    `L ${x0 + s - along(r)} ${top + r}`,
    `Q ${x0 + s} ${top} ${x0 + s + r} ${top}`,
    `L ${x1 - s - r} ${top}`,
    `Q ${x1 - s} ${top} ${x1 - s + along(r)} ${top + r}`,
    `L ${x1 - along(f)} ${base - f}`,
    `Q ${x1} ${base} ${x1 + f} ${base}`,
  ].join(" ");
}

type FolderLineProps = {
  listRef: RefObject<HTMLElement | null>;
  selected: string;
  shape: FolderShape;
};

export function FolderLine({ listRef, selected, shape }: FolderLineProps) {
  const box = useListBox(listRef);
  const current = box?.tabs.find((tab) => tab.id === selected);

  if (!box || !current) {
    return null;
  }

  const base = box.height - 0.75;
  const line = `M 0 ${base} ${folderTab(current, current.top - shape.lift, base, shape)} L ${box.width} ${base}`;

  return (
    <svg className="folder-line" width={box.width} height={box.height} aria-hidden="true">
      {shape.everyTab &&
        box.tabs.map((tab) => {
          const top = tab.id === selected ? tab.top - shape.lift : tab.top - shape.lift + shape.drop;
          const start = tab.left - shape.pad - shape.foot;

          return (
            <path
              key={tab.id}
              className="folder-line__back"
              style={{ d: `path("M ${start} ${base} ${folderTab(tab, top, base, shape)}")` } as CSSProperties}
            />
          );
        })}
      <path className="folder-line__front" style={{ d: `path("${line}")` } as CSSProperties} />
    </svg>
  );
}
