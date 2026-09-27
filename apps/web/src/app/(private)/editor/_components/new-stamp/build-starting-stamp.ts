import type { Fragrance, StampDesign } from "@scend/contracts";
import { STAMP_TEMPLATE, TEXT_LINE_HEIGHT } from "../stamp-editor/constants";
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

function formatStampDate(date: Date) {
  return `${MONTH_NAMES[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

export async function buildStartingStamp(
  fragrance: StartingStampFragrance,
  date: Date,
): Promise<StampDesign> {
  const brandText = STAMP_TEMPLATE.texts.brand;
  const perfumeText = STAMP_TEMPLATE.texts.perfume;

  const brandLineCount = await countTextLines(fragrance.brand.name, brandText.fontSize);
  const extraBrandHeight = (brandLineCount - 1) * brandText.fontSize * TEXT_LINE_HEIGHT;

  return {
    backgroundColor: STAMP_TEMPLATE.backgroundColor,
    noise: STAMP_TEMPLATE.noise,
    image: null,
    texts: [
      { ...brandText, id: "brand", text: fragrance.brand.name },
      { ...perfumeText, id: "perfume", text: fragrance.name, y: perfumeText.y + extraBrandHeight },
      { ...STAMP_TEMPLATE.texts.date, id: "date", text: formatStampDate(date) },
    ],
  };
}
