import type { ImageLoaderProps } from "next/image";

export function isSanityImage(src: string) {
  try {
    return new URL(src).hostname === "cdn.sanity.io";
  } catch {
    return false;
  }
}

/** Sanity's CDN does the resizing: no Vercel image optimizer, no function. */
export function sanityLoader({ src, width, quality }: ImageLoaderProps) {
  const url = new URL(src);
  url.searchParams.set("w", String(width));
  url.searchParams.set("q", String(quality ?? 75));
  url.searchParams.set("auto", "format"); // AVIF/WebP when the browser supports it
  url.searchParams.set("fit", "max"); // never upscale
  return url.toString();
}
