import type { CSSProperties } from "react";

export function Shot({
  name,
  alt,
  eager = false,
  className,
  width = 1280,
  height = 800,
  style,
}: {
  name: string;
  alt: string;
  eager?: boolean;
  className?: string;
  width?: number;
  height?: number;
  style?: CSSProperties;
}) {
  return (
    <picture className={className} style={style}>
      <source srcSet={`/screenshots/${name}.webp`} type="image/webp" />
      <img
        src={`/screenshots/${name}.png`}
        alt={alt}
        width={width}
        height={height}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
      />
    </picture>
  );
}
