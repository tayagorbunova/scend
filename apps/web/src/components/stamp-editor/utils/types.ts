export type StampTextBlock = {
  id: string;
  text: string;
  x: number;
  y: number;
  fontSize: number;
  fill: string;
  rotation: number;
  scaleX: number;
  scaleY: number;
};

export type StampImage = {
  src: string;
  x: number;
  y: number;
  scaleX: number;
  scaleY: number;
  rotation: number;
};

export type StampState = {
  backgroundColor: string;
  noise: number;
  image: StampImage | null;
  texts: StampTextBlock[];
};
