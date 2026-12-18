import { useState } from "react";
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

export function Thumbnail({
  video,
  base,
  path,
  ...props
}: ImgHTMLAttributes<HTMLImageElement> & {
  video?: string | null;
  base?: string;
  path?: string;
}) {
  const [failed, fail] = useState("");
  if (video && video !== failed)
    return (
      <img
        {...props}
        referrerPolicy="no-referrer"
        className={(props.className || "") + " youtubeThumb"}
        src={"https://i.ytimg.com/vi/" + video + "/mqdefault.jpg"}
        onError={() => fail(video)}
      />
    );
  if (base && path) return <Sprite {...props} base={base} path={path} />;
  return (
    <span className="thumbFallback" aria-hidden="true">
      ▶
    </span>
  );
}
