import { describe, expect, it } from "vitest";
import { arrangePhotoRows } from "./arrange-photo-rows";

function photos(...ratios: number[]) {
  return ratios.map((ratio, index) => ({ id: `photo-${index}`, ratio }));
}

function rowSizes(ratios: number[]) {
  return arrangePhotoRows(photos(...ratios)).map((row) => row.length);
}

describe("arrangePhotoRows", () => {
  it("puts up to 3 photos in one row", () => {
    expect(rowSizes([1])).toEqual([1]);
    expect(rowSizes([1, 1])).toEqual([2]);
    expect(rowSizes([1, 1, 1])).toEqual([3]);
  });

  it("never leaves one photo alone and huge at the end: 4 is 2 + 2, 7 is 2 + 2 + 3", () => {
    expect(rowSizes(Array<number>(4).fill(1))).toEqual([2, 2]);
    expect(rowSizes(Array<number>(7).fill(1))).toEqual([2, 2, 3]);
  });

  it("starts with a row of 2 when 2 photos are left over: 5 is 2 + 3, 8 is 2 + 3 + 3", () => {
    expect(rowSizes(Array<number>(5).fill(1))).toEqual([2, 3]);
    expect(rowSizes(Array<number>(8).fill(1))).toEqual([2, 3, 3]);
  });

  it("gives every photo of a row its own row when one would get under 15% of it, so a tall photo next to a panorama isn't a sliver", () => {
    expect(rowSizes([1 / 3, 4])).toEqual([1, 1]);
    expect(rowSizes([3 / 4, 3 / 2, 2 / 3])).toEqual([3]);
  });

  it("keeps the photos in the order they were added", () => {
    const added = photos(1 / 3, 4, 1, 1, 16 / 9, 4 / 5, 1);

    expect(arrangePhotoRows(added).flat()).toEqual(added);
  });
});
