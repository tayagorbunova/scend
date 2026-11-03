const ROW_SIZE = 3;
const MIN_SHARE_OF_ROW = 0.15;

type ShapedPhoto = {
  ratio: number;
};

function getRowSizes(count: number) {
  if (count <= ROW_SIZE) {
    return [count];
  }

  const fullRows = Math.floor(count / ROW_SIZE);
  const fullRowSizes = (rows: number) => Array<number>(rows).fill(ROW_SIZE);

  switch (count % ROW_SIZE) {
    case 0:
      return fullRowSizes(fullRows);
    case 1:
      return [2, 2, ...fullRowSizes(fullRows - 1)];
    default:
      return [2, ...fullRowSizes(fullRows)];
  }
}

function isSquashed(row: ShapedPhoto[]) {
  const ratioSum = row.reduce((sum, photo) => sum + photo.ratio, 0);

  return row.some((photo) => photo.ratio / ratioSum < MIN_SHARE_OF_ROW);
}

export function arrangePhotoRows<T extends ShapedPhoto>(photos: T[]): T[][] {
  let start = 0;

  return getRowSizes(photos.length).flatMap((size) => {
    const row = photos.slice(start, start + size);

    start += size;

    return isSquashed(row) ? row.map((photo) => [photo]) : [row];
  });
}
