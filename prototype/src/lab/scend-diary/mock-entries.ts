import bottleTable from "./photos/bottle-table.svg";
import candles from "./photos/candles.svg";
import cityEvening from "./photos/city-evening.svg";
import flowers from "./photos/flowers.svg";
import gift from "./photos/gift.svg";
import panorama from "./photos/panorama.svg";
import seaside from "./photos/seaside.svg";
import shelf from "./photos/shelf.svg";
import street from "./photos/street.svg";
import sunset from "./photos/sunset.svg";
import tall from "./photos/tall.svg";
import tiles from "./photos/tiles.svg";

export type DiaryPhoto = {
  id: string;
  url: string;
  ratio: number;
};

export type DiaryEntry = {
  id: string;
  addedAt: string;
  text: string;
  photos: DiaryPhoto[];
};

export const PHOTOS = {
  bottleTable: { id: "p-bottle-table", url: bottleTable, ratio: 1 },
  candles: { id: "p-candles", url: candles, ratio: 3 / 4 },
  cityEvening: { id: "p-city-evening", url: cityEvening, ratio: 3 / 2 },
  flowers: { id: "p-flowers", url: flowers, ratio: 4 / 5 },
  gift: { id: "p-gift", url: gift, ratio: 4 / 5 },
  panorama: { id: "p-panorama", url: panorama, ratio: 4 },
  seaside: { id: "p-seaside", url: seaside, ratio: 4 / 3 },
  shelf: { id: "p-shelf", url: shelf, ratio: 3 / 4 },
  street: { id: "p-street", url: street, ratio: 2 / 3 },
  sunset: { id: "p-sunset", url: sunset, ratio: 16 / 9 },
  tall: { id: "p-tall", url: tall, ratio: 1 / 3 },
  tiles: { id: "p-tiles", url: tiles, ratio: 1 },
} satisfies Record<string, DiaryPhoto>;

export const MOCK_ENTRIES: DiaryEntry[] = [
  {
    id: "e1",
    addedAt: "2026-11-02",
    text: "Second day in a row. It lasts much longer on my scarf than on skin, still there this morning.",
    photos: [],
  },
  {
    id: "e2",
    addedAt: "2026-10-24",
    text: "Dinner on Rua da Rosa with Anya. Someone at the next table asked what I was wearing 🙂",
    photos: [PHOTOS.cityEvening, PHOTOS.candles, PHOTOS.street],
  },
  {
    id: "e3",
    addedAt: "2026-10-12",
    text: "",
    photos: [PHOTOS.shelf],
  },
  {
    id: "e4",
    addedAt: "2026-09-30",
    text: "Notes, from the box:\nTop: orange, bergamot, grapefruit\nHeart: rose, jasmine, litchi\nBase: patchouli, vetiver, vanilla, white musk\n\nI only really smell the patchouli after an hour.",
    photos: [],
  },
  {
    id: "e5",
    addedAt: "2026-08-14",
    text: "Lisbon, four days. Too warm for it in the afternoon, perfect after sunset.",
    photos: [PHOTOS.seaside, PHOTOS.sunset, PHOTOS.flowers, PHOTOS.tiles],
  },
  {
    id: "e6",
    addedAt: "2026-06-03",
    text: "My first bottle! A birthday present from my sister.",
    photos: [PHOTOS.gift, PHOTOS.bottleTable],
  },
];
