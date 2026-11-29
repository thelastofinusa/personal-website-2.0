/** biome-ignore-all lint/correctness/useExhaustiveDependencies: just ignore */
"use client";

import { ImageOff } from "lucide-react";
import Image, { type ImageProps as NextImageProps } from "next/image";
import {
  type CSSProperties,
  forwardRef,
  type ReactEventHandler,
  useEffect,
  useMemo,
  useState,
} from "react";
import { isSanityImage, sanityLoader } from "@/lib/image-loader";
import { cn } from "@/lib/utils";

interface CustomImageProps
  extends Omit<NextImageProps, "src" | "onError" | "onLoad"> {
  src?: string;
  fallbackSrc?: string | null;
  onError?: ReactEventHandler<HTMLImageElement>;
  onLoad?: ReactEventHandler<HTMLImageElement>;
}

export const CustomImage = forwardRef<HTMLImageElement, CustomImageProps>(
  (
    {
      src,
      fallbackSrc = null,
      width = 800,
      height = 600,
      alt = "",
      quality,
      referrerPolicy,
      className,
      style,
      onError,
      onLoad,
      ...props
    },
    ref,
  ) => {
    const [failed, setFailed] = useState<string[]>([]);
    const [loadedSrc, setLoadedSrc] = useState<string | null>(null);

    const candidates = useMemo(
      () =>
        [src, fallbackSrc].filter((candidate): candidate is string =>
          Boolean(candidate),
        ),
      [src, fallbackSrc],
    );

    const candidateKey = candidates.join("|");
    useEffect(() => {
      setFailed([]);
    }, [candidateKey]);

    const current = candidates.find((candidate) => !failed.includes(candidate));

    // Unavailable state: calm, clean surface with a centered icon.
    if (!current) {
      const fallbackStyle: CSSProperties = {
        ...(!props.fill && width && height
          ? { aspectRatio: `${width} / ${height}` }
          : {}),
        ...style,
      };

      return (
        <span
          role="img"
          aria-label={alt || "Image unavailable"}
          data-error={true}
          className={cn(
            "flex items-center justify-center select-none",
            "bg-muted/40 text-muted-foreground/65",
            className,
          )}
          style={fallbackStyle}
        >
          <ImageOff
            aria-hidden="true"
            className="h-5 max-h-[40%] w-5 max-w-[40%]"
            strokeWidth={1.6}
          />
        </span>
      );
    }

    const isThirdParty = !current.startsWith("/") && !isSanityImage(current);
    const isLoaded = loadedSrc === current;

    const handleLoad: ReactEventHandler<HTMLImageElement> = (event) => {
      setLoadedSrc(current);
      onLoad?.(event);
    };

    const handleError: ReactEventHandler<HTMLImageElement> = (event) => {
      setFailed((prev) => (prev.includes(current) ? prev : [...prev, current]));
      onError?.(event);
    };

    const baseProps = {
      ...props,
      ref,
      src: current,
      alt,
      width,
      height,
      quality,
      // Smoothly fades in as soon as the image is ready.
      className: cn(
        "transition-opacity duration-300 ease-out",
        !isLoaded ? "bg-muted/50 text-transparent opacity-0" : "opacity-100",
        className,
      ),
      style,
      referrerPolicy: isThirdParty ? "no-referrer" : referrerPolicy,
      onLoad: handleLoad,
      onError: handleError,
    } as const;

    // Sanity assets are resized by Sanity's own CDN: no Vercel optimizer, no function.
    if (isSanityImage(current)) {
      return <Image loader={sanityLoader} {...baseProps} />;
    }

    // Local assets go through the default loader.
    if (current.startsWith("/")) {
      return <Image {...baseProps} />;
    }

    // Third-party URLs (OG images, daily-app logos) load directly, no proxy.
    return <Image unoptimized {...baseProps} />;
  },
);

CustomImage.displayName = "CustomImage";
