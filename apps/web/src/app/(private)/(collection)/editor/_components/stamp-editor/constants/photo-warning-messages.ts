import type { PhotoWarning } from "@scend/contracts";

export const PHOTO_WARNING_MESSAGES: Record<PhotoWarning, string> = {
  uncertain: "This cutout may be off. Try another photo if it doesn't look right.",
  nearly_empty: "Almost nothing was kept. Try another photo.",
  barely_changed: "The background may not have been removed. Try another photo.",
};
