import type { ImgHTMLAttributes } from "react";

export function Sprite({
  base,
  path,
  ...image
}: ImgHTMLAttributes<HTMLImageElement> & { base: string; path: string }) {
  return (
    <picture style={{ display: "contents" }}>
      <source
        media="(prefers-reduced-motion: reduce)"
        srcSet={base + "still/" + path}
      />
      <img {...image} src={base + path} />
    </picture>
  );
}
