/** biome-ignore-all lint/correctness/useExhaustiveDependencies: just ignore */
"use client";

import { ImageOff } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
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
import { GallerySlash } from "reicon-react";

interface CustomImageProps
  extends Omit<NextImageProps, "src" | "onError" | "onLoad"> {
  src?: string;
  fallbackSrc?: string | null;
  onError?: ReactEventHandler<HTMLImageElement>;
  onLoad?: ReactEventHandler<HTMLImageElement>;
  /**
   * Wraps the image in a relative container and shows a skeleton while
   * loading. Opt-in so existing usages keep their layout.
   */
  showStatus?: boolean;
  containerClassName?: string;
  unavailableLabel?: string;
}

/* -------------------------------------------------------------------------- */
/*  Loading: webpage wireframe + shimmer sweep                                */
/* -------------------------------------------------------------------------- */

const bar = "absolute rounded-full bg-foreground/[0.07]";

function ImageSkeleton() {
  return (
    <motion.span
      aria-hidden="true"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="bg-muted/60 pointer-events-none absolute inset-0 block overflow-hidden"
    >
      {/* nav */}
      <span className={cn(bar, "top-[7%] left-[5%] h-[3.5%] w-[10%]")} />
      <span className={cn(bar, "top-[7%] right-[5%] h-[3.5%] w-[26%]")} />

      {/* headline + copy + button */}
      <span className={cn(bar, "top-[28%] left-[5%] h-[7%] w-[48%]")} />
      <span className={cn(bar, "top-[39%] left-[5%] h-[7%] w-[36%]")} />
      <span className={cn(bar, "top-[54%] left-[5%] h-[3%] w-[44%]")} />
      <span className={cn(bar, "top-[60%] left-[5%] h-[3%] w-[32%]")} />
      <span className={cn(bar, "top-[70%] left-[5%] h-[8%] w-[16%]")} />

      {/* hero visual */}
      <span className="bg-foreground/6 absolute top-[24%] right-[5%] h-[52%] w-[32%] rounded-xl" />

      {/* shimmer sweep */}
      <motion.span
        className="absolute inset-y-0 left-0 w-2/3 -skew-x-12"
        style={{
          background:
            "linear-gradient(90deg, transparent, color-mix(in oklab, var(--foreground) 9%, transparent), transparent)",
        }}
        initial={{ x: "-120%" }}
        animate={{ x: "260%" }}
        transition={{
          duration: 1.6,
          ease: "linear",
          repeat: Number.POSITIVE_INFINITY,
          repeatDelay: 0.2,
        }}
      />
    </motion.span>
  );
}

/* -------------------------------------------------------------------------- */
/*  Unavailable: dot grid + vignette + icon tile + label                      */
/* -------------------------------------------------------------------------- */

function ImageUnavailable({
  alt,
  label,
  className,
  style,
}: {
  alt: string;
  label: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <span
      role="img"
      aria-label={alt || label}
      data-error={true}
      className={cn(
        "bg-muted/40 text-foreground @container relative flex items-center justify-center overflow-hidden select-none",
        className,
      )}
      style={style}
    >
      {/* dot grid, faded toward the edges */}
      <span
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
          backgroundSize: "14px 14px",
          maskImage:
            "radial-gradient(ellipse at center, black 20%, transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at center, black 20%, transparent 75%)",
        }}
      />
      {/* soft glow behind the tile */}
      <span
        aria-hidden="true"
        className="bg-foreground/4 absolute size-1/2 rounded-full blur-2xl"
      />

      <motion.span
        initial={{ opacity: 0, y: 6, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="relative flex flex-col items-center gap-2.5"
      >
        <span className="bg-background/80 ring-border/70 text-muted-foreground flex size-10 items-center justify-center rounded-xl shadow-sm ring-1 backdrop-blur-sm">
          <GallerySlash aria-hidden="true" className="size-4.5" strokeWidth={1.6} />
        </span>
        <span className="hidden flex-col items-center gap-0.5 text-center @[180px]:flex">
          <span className="text-foreground/80 text-xs font-medium">
            {label}
          </span>
          <span className="text-muted-foreground text-[11px]">
            Couldn't load this image
          </span>
        </span>
      </motion.span>
    </span>
  );
}

/* -------------------------------------------------------------------------- */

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
      showStatus = false,
      containerClassName,
      unavailableLabel = "Preview unavailable",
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

    if (!current) {
      const fallbackStyle: CSSProperties = {
        ...(!props.fill && width && height
          ? { aspectRatio: `${width} / ${height}` }
          : {}),
        ...style,
      };

      return (
        <ImageUnavailable
          alt={alt}
          label={unavailableLabel}
          className={className}
          style={fallbackStyle}
        />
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
      className: cn(
        "transition-opacity duration-500 ease-out",
        showStatus && "relative",
        !isLoaded
          ? showStatus
            ? "text-transparent opacity-0"
            : "bg-muted/50 text-transparent opacity-0"
          : "opacity-100",
        className,
      ),
      style,
      referrerPolicy: isThirdParty ? "no-referrer" : referrerPolicy,
      onLoad: handleLoad,
      onError: handleError,
    } as const;

    let image: React.ReactNode;
    if (isSanityImage(current)) {
      // Sanity's own CDN resizes: no Vercel optimizer, no function.
      image = <Image loader={sanityLoader} {...baseProps} />;
    } else if (current.startsWith("/")) {
      image = <Image {...baseProps} />;
    } else {
      // Third-party URLs (OG images, daily-app logos) load directly, no proxy.
      image = <Image unoptimized {...baseProps} />;
    }

    if (!showStatus) return image;

    return (
      <span
        className={cn(
          "relative block overflow-hidden",
          containerClassName ?? "size-full",
        )}
      >
        <AnimatePresence>
          {!isLoaded && <ImageSkeleton key="skeleton" />}
        </AnimatePresence>
        {image}
      </span>
    );
  },
);

CustomImage.displayName = "CustomImage";
