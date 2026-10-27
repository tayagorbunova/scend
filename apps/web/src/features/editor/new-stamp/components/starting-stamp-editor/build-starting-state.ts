import type { Fragrance, UploadedPhoto } from "@scend/contracts";
import { DEFAULT_PHOTO_PLACEMENT } from "../../../constants/editor-defaults";
import { TEXT_LINE_HEIGHT } from "../../../constants/text-box";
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
  cutout: UploadedPhoto | null;
  date: Date;
  brandLineCount: number;
};

function formatStampDate(date: Date) {
  return `${MONTH_NAMES[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

function toStartingPhoto(cutout: UploadedPhoto): EditorPhoto {
  return {
    id: cutout.id,
    url: cutout.url,
    warning: cutout.warning,
    naturalSize: { width: cutout.width, height: cutout.height },
    placement: DEFAULT_PHOTO_PLACEMENT,
  };
}

export function buildStartingState({
  fragrance,
  cutout,
  date,
  brandLineCount,
}: StartingStamp): EditorState {
  const { brand, fragrance: name, date: dateText } = STAMP_TEMPLATE.texts;
  const extraBrandHeight = (brandLineCount - 1) * brand.fontSize * TEXT_LINE_HEIGHT;

  return {
    backgroundColor: STAMP_TEMPLATE.backgroundColor,
    noise: STAMP_TEMPLATE.noise,
    texts: [
      { ...brand, id: "brand", text: fragrance.brand.name },
      { ...name, id: "fragrance", text: fragrance.name, y: name.y + extraBrandHeight },
      { ...dateText, id: "date", text: formatStampDate(date) },
    ],
    photo: cutout && toStartingPhoto(cutout),
    interaction: cutout ? { kind: "photo" } : { kind: "none" },
  };
}
