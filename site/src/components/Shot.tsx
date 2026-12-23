export function Shot({ name, alt, eager = false, className }: { name: string; alt: string; eager?: boolean; className?: string }) {
  return (
    <picture className={className}>
      <source srcSet={`/screenshots/${name}.webp`} type="image/webp" />
      <img
        src={`/screenshots/${name}.png`}
        alt={alt}
        width={1280}
        height={800}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
      />
    </picture>
  );
}
