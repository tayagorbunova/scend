import cocoMademoiselle from "@/fake-api/seed/images/ab3fdfc7-f4e4-4788-a2c7-7e75ccdcf251.webp";
import oudWood from "@/fake-api/seed/images/d438ec83-2a1c-4c2c-b8f7-2f9575a523b9.webp";
import bleuDeChanel from "@/fake-api/seed/images/4412f94e-9c5f-496f-8e0e-2a8a1420d5dc.webp";
import woodSage from "@/fake-api/seed/images/d1286f2d-22ae-4b6d-aa8b-f3af494d5959.webp";
import jadore from "@/fake-api/seed/images/22c1c523-b887-4583-a729-5029f7355b7c.webp";
import numberFive from "@/fake-api/seed/images/99f26665-ca27-49a2-b8f2-5c8c90691571.webp";
import limeBasil from "@/fake-api/seed/images/7f2074d3-96d4-46fc-8b3b-01d5a23afb69.webp";
import baccarat from "@/fake-api/seed/images/8ee1fcdc-ce54-4571-ad92-2bb0ebfb06f8.webp";
import santal from "@/fake-api/seed/images/2ace9952-6e0b-40e6-b180-1908d4d02f5a.webp";
import gypsyWater from "@/fake-api/seed/images/37f6e348-762a-417a-8f96-7c62e53801e3.webp";
import philosykos from "@/fake-api/seed/images/ff7def35-d2a4-4423-b679-1abdfb7cb031.webp";
import shalimar from "@/fake-api/seed/images/f5ebe13f-38aa-45d8-988a-ee0a03546f83.webp";
import flowerbomb from "@/fake-api/seed/images/cfcb45b8-5e1b-4463-ac85-1b0c47cc1c1e.webp";
import fico from "@/fake-api/seed/images/ea617bc0-be38-4e63-8a61-5aa098f4af51.webp";

export const STAMPS = [
  { name: "Coco Mademoiselle", src: cocoMademoiselle },
  { name: "Oud Wood", src: oudWood },
  { name: "Bleu de Chanel", src: bleuDeChanel },
  { name: "Wood Sage & Sea Salt", src: woodSage },
  { name: "J’Adore", src: jadore },
  { name: "N°5", src: numberFive },
  { name: "Lime Basil & Mandarin", src: limeBasil },
  { name: "Baccarat Rouge 540", src: baccarat },
  { name: "Santal 33", src: santal },
  { name: "Gypsy Water", src: gypsyWater },
  { name: "Philosykos", src: philosykos },
  { name: "Shalimar", src: shalimar },
  { name: "Flowerbomb", src: flowerbomb },
  { name: "Fico di Amalfi", src: fico },
];

export function findStamp(name: string) {
  return STAMPS.find((stamp) => stamp.name === name) ?? STAMPS[0]!;
}
