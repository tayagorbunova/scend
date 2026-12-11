import type { CSSProperties, ImgHTMLAttributes, Ref } from "react";

type ImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> & {
  src: string;
  fill?: boolean;
  unoptimized?: boolean;
  priority?: boolean;
  ref?: Ref<HTMLImageElement>;
};

const FILL_STYLE: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%" };

export default function Image({ fill, unoptimized: _unoptimized, priority: _priority, style, ...props }: ImageProps) {
  return <img decoding="async" style={fill ? { ...FILL_STYLE, ...style } : style} {...props} />;
}
