const BLACK = "#000000";
const WHITE = "#ffffff";
const LIGHT_FROM = 150;

function getChannel(hex: string, index: number) {
  return Number.parseInt(hex.slice(1 + index * 2, 3 + index * 2), 16);
}

function getBrightness(hex: string) {
  return 0.299 * getChannel(hex, 0) + 0.587 * getChannel(hex, 1) + 0.114 * getChannel(hex, 2);
}

export function getGridInk(backgroundColor: string) {
  return getBrightness(backgroundColor) > LIGHT_FROM ? BLACK : WHITE;
}
