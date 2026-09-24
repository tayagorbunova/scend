export type StampTransform = {
  x: number;
  y: number;
  rotation: number;
  scaleX: number;
  scaleY: number;
};

export type StampTextBlock = StampTransform & {
  id: string;
  text: string;
  fontSize: number;
  fill: string;
};

export type StampImage = StampTransform & {
  src: string;
};

export type StampDesign = {
  backgroundColor: string;
  noise: number;
  image: StampImage | null;
  texts: StampTextBlock[];
};
