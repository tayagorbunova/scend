import type { Fragrance, StampDesign, UploadedPhoto } from "@scend/contracts";
import {
  DEFAULT_PHOTO_PLACEMENT,
  STAMP_TEMPLATE,
  TEXT_LINE_HEIGHT,
} from "../stamp-editor/constants";
import { countTextLines } from "../stamp-editor/text-measurement";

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

type StartingStampFragrance = Pick<Fragrance, "name" | "brand">;

type StartingStampCutout = Pick<UploadedPhoto, "id">;

function formatStampDate(date: Date) {
  return `${MONTH_NAMES[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

function placeCutout(cutout: StartingStampCutout | null): StampDesign["image"] {
  if (!cutout) {
    return null;
  }

  return { ...DEFAULT_PHOTO_PLACEMENT, imageId: cutout.id };
}

export async function buildStartingStamp(
  fragrance: StartingStampFragrance,
  cutout: StartingStampCutout | null,
  date: Date,
): Promise<StampDesign> {
  const brandText = STAMP_TEMPLATE.texts.brand;
  const perfumeText = STAMP_TEMPLATE.texts.perfume;

  const brandLineCount = await countTextLines(fragrance.brand.name, brandText.fontSize);
  const extraBrandHeight = (brandLineCount - 1) * brandText.fontSize * TEXT_LINE_HEIGHT;

  return {
    backgroundColor: STAMP_TEMPLATE.backgroundColor,
    noise: STAMP_TEMPLATE.noise,
    image: placeCutout(cutout),
    texts: [
      { ...brandText, id: "brand", text: fragrance.brand.name },
      { ...perfumeText, id: "perfume", text: fragrance.name, y: perfumeText.y + extraBrandHeight },
      { ...STAMP_TEMPLATE.texts.date, id: "date", text: formatStampDate(date) },
    ],
  };
}
