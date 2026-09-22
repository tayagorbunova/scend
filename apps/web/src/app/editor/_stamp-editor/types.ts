export type TransformOptions = {
  x: number;
  y: number;
  rotation: number;
  scaleX: number;
  scaleY: number;
};

export type StampTextBlock = TransformOptions & {
  id: string;
  text: string;
  fontSize: number;
  fill: string;
};

export type StampImage = TransformOptions & {
  src: string;
};

export type Stamp = {
  backgroundColor: string;
  noise: number;
  image: StampImage | null;
  texts: StampTextBlock[];
};

export type Selection = { kind: "image" } | { kind: "text"; id: StampTextBlock["id"] } | null;
