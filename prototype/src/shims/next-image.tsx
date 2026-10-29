import type { ImgHTMLAttributes, Ref } from "react";

type ImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> & {
  src: string;
  unoptimized?: boolean;
  priority?: boolean;
  ref?: Ref<HTMLImageElement>;
};

export default function Image({ unoptimized: _unoptimized, priority: _priority, ...props }: ImageProps) {
  return <img decoding="async" {...props} />;
}
