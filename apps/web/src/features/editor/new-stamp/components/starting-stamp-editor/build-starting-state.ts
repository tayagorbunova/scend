import type { Fragrance, UploadedPhoto } from "@scend/contracts";
import { DEFAULT_STAMP_EDGE } from "@/lib/stamp-outline";
import { DEFAULT_PHOTO_PLACEMENT } from "../../../constants/editor-defaults";
import { TEXT_LINE_HEIGHT } from "../../../constants/text-box";
import { toEdgeChoice } from "../../../helpers/edge-choice";
import type { EditorPhoto, EditorState } from "../../../types/editor-state";
import { STAMP_TEMPLATE } from "./stamp-template";

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

type StartingStamp = {
  fragrance: Pick<Fragrance, "name" | "brand">;
  photo: UploadedPhoto | null;
  date: Date;
  brandLineCount: number;
};

function formatStampDate(date: Date) {
  return `${MONTH_NAMES[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

function toStartingPhoto(photo: UploadedPhoto): EditorPhoto {
  return {
    id: photo.id,
    url: photo.url,
    warning: photo.warning,
    naturalSize: { width: photo.width, height: photo.height },
    placement: { ...DEFAULT_PHOTO_PLACEMENT, zIndex: 0 },
  };
}

export function buildStartingState({
  fragrance,
  photo,
  date,
  brandLineCount,
}: StartingStamp): EditorState {
  const { brand, fragrance: name, date: dateText } = STAMP_TEMPLATE.texts;
  const extraBrandHeight = (brandLineCount - 1) * brand.fontSize * TEXT_LINE_HEIGHT;

  return {
    backgroundColor: STAMP_TEMPLATE.backgroundColor,
    noise: STAMP_TEMPLATE.noise,
    edge: toEdgeChoice(DEFAULT_STAMP_EDGE),
    frame: null,
    texts: [
      { ...brand, id: "brand", text: fragrance.brand.name, zIndex: 1 },
      { ...name, id: "fragrance", text: fragrance.name, y: name.y + extraBrandHeight, zIndex: 2 },
      { ...dateText, id: "date", text: formatStampDate(date), zIndex: 3 },
    ],
    photos: photo ? [toStartingPhoto(photo)] : [],
    interaction: photo ? { kind: "photo", id: photo.id } : { kind: "none" },
  };
}
