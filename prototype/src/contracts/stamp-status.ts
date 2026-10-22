export const STAMP_STATUSES = ["draft", "saved"] as const;

export type StampStatus = (typeof STAMP_STATUSES)[number];
