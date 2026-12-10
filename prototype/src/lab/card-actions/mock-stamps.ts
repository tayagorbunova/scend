import amberSquare from "../../../sample-photos/amber-square.png";
import blueColumn from "../../../sample-photos/blue-column.png";
import citrusDropper from "../../../sample-photos/citrus-dropper.png";
import greenApothecary from "../../../sample-photos/green-apothecary.png";
import lavenderFacet from "../../../sample-photos/lavender-facet.png";
import noirFlask from "../../../sample-photos/noir-flask.png";
import roseFlask from "../../../sample-photos/rose-flask.png";

export type LabStamp = {
  name: string;
  brand: string;
  concentration: string | null;
  background: string;
  ink: string;
  photo: string;
  entries: number;
};

export const STAMPS: LabStamp[] = [
  { name: "Replica Jazz Club", brand: "Maison Margiela", concentration: "Eau de Toilette", background: "#ffffff", ink: "#2f6b2a", photo: greenApothecary, entries: 3 },
  { name: "Fleur de Peau", brand: "Diptyque", concentration: "Eau de Parfum", background: "#f3ead8", ink: "#8a5a2b", photo: amberSquare, entries: 1 },
  { name: "Rose Prick", brand: "Tom Ford", concentration: "Eau de Parfum", background: "#f4d6e1", ink: "#a3375f", photo: lavenderFacet, entries: 0 },
  { name: "Coco Mademoiselle", brand: "Chanel", concentration: "Eau de Parfum", background: "#e0458b", ink: "#ffffff", photo: roseFlask, entries: 12 },
  { name: "Shalimar", brand: "Guerlain", concentration: "Eau de Parfum", background: "#2e3d78", ink: "#ffffff", photo: blueColumn, entries: 2 },
];

export type StressCase = {
  label: string;
  stamp: LabStamp;
  isNarrow?: boolean;
};

const LONG_NAME: LabStamp = {
  name: "Eau de Parfum Intense Extraordinaire Absolue de Nuit",
  brand: "Maison Francis Kurkdjian Paris Collection Privée",
  concentration: "Extrait de Parfum",
  background: "#ffffff",
  ink: "#3b3b3b",
  photo: noirFlask,
  entries: 1284,
};

export const STRESS_CASES: StressCase[] = [
  { label: "Long name and brand, white stamp", stamp: LONG_NAME },
  {
    label: "Unbreakable name, pale pink stamp",
    stamp: { ...LONG_NAME, name: "Supercalifragilisticbergamotandvetiverabsolutelyeverything", brand: "Le Labo", background: "#f4d6e1", ink: "#a3375f", photo: lavenderFacet },
  },
  {
    label: "One letter, black stamp",
    stamp: { name: "Y", brand: "YSL", concentration: "Eau de Parfum", background: "#000000", ink: "#ffffff", photo: noirFlask, entries: 0 },
  },
  {
    label: "No concentration, cream stamp",
    stamp: { name: "Another 13", brand: "Le Labo", concentration: null, background: "#f3ead8", ink: "#8a5a2b", photo: amberSquare, entries: 1 },
  },
  {
    label: "Other scripts and emoji",
    stamp: { name: "夜のバラ 🌹✨", brand: "Парфюмерный дом «Сирень»", concentration: "Eau de Parfum", background: "#e0458b", ink: "#ffffff", photo: roseFlask, entries: 2 },
  },
  {
    label: "Right to left",
    stamp: { name: "عود ملكي", brand: "عطور الشرق", concentration: "Extrait de Parfum", background: "#2e3d78", ink: "#ffffff", photo: blueColumn, entries: 5 },
  },
  {
    label: "Pastel over the light line",
    stamp: { name: "Delina", brand: "Parfums de Marly", concentration: "Eau de Parfum", background: "#eebfd0", ink: "#7a2f4c", photo: lavenderFacet, entries: 4 },
  },
  {
    label: "Pink just under the light line",
    stamp: { name: "Gypsy Water", brand: "Byredo", concentration: "Eau de Parfum", background: "#e9a5bd", ink: "#5c1f36", photo: roseFlask, entries: 0 },
  },
  {
    label: "Yellow over the light line",
    stamp: { name: "Neroli Portofino", brand: "Tom Ford", concentration: "Eau de Parfum", background: "#f7e27a", ink: "#5c4a00", photo: citrusDropper, entries: 0 },
  },
  { label: "320 px wide", stamp: LONG_NAME, isNarrow: true },
];
