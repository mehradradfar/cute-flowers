type Props = React.ImgHTMLAttributes<HTMLImageElement> & { src: string; fill?: boolean; priority?: boolean; sizes?: string };

export default function Image({ src, fill, priority, style, className, alt = "", ...rest }: Props) {
  const s = src.startsWith("/") ? "." + src : src;
  return (
    <img
      src={s}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      className={className}
      style={fill ? { position: "absolute", inset: 0, width: "100%", height: "100%", ...style } : style}
      {...rest}
    />
  );
}
