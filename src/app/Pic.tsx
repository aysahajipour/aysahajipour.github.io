import type { ImgHTMLAttributes } from "react";

const avif = (list: string) => list.replace(/\.webp\b/g, ".avif");

/** A site picture: AVIF (about half the size) where the browser knows it, the WebP next to it everywhere else. */
export default function Pic({ src, srcSet, sizes, alt, ...rest }: ImgHTMLAttributes<HTMLImageElement> & { src: string; alt: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <picture className="pic"><source srcSet={avif(srcSet ?? src)} sizes={sizes} type="image/avif"/><img src={src} srcSet={srcSet} sizes={sizes} alt={alt} {...rest}/></picture>;
}
