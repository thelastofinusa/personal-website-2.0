"use client";

import {
  AnimatePresence,
  type MotionValue,
  motion,
  useSpring,
  useTransform,
  useVelocity,
  type Variants,
} from "motion/react";
import type React from "react";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Frame } from "@/components/reusable/reui/frame";
import { BrowserWindow } from "@/components/shared/browser-window";
import { CustomImage } from "@/components/shared/image";
import type { PreviewItem } from "@/types";

interface ImagePortalProps {
  activeId: string | null;
  /** 1 = next item is lower on the page (slide up), -1 = higher (slide down). */
  direction: 1 | -1;
  previews: PreviewItem[];
  maxWidth: number;
  /** The frame follows the image height, but never grows past this. */
  maxHeight: number;
  /** Raw cursor position (motion values owned by the provider). */
  x: MotionValue<number>;
  y: MotionValue<number>;
}

const CURSOR_SPRING = { stiffness: 220, damping: 26, mass: 0.9 } as const;
const CURVE_SPRING = { stiffness: 180, damping: 22, mass: 0.8 } as const;
const HEIGHT_SPRING = {
  type: "spring" as const,
  stiffness: 260,
  damping: 28,
  mass: 0.8,
};
const EASE_IN = [0.22, 1, 0.36, 1] as const;
const EASE_OUT = [0.25, 0.46, 0.45, 0.94] as const;

const REVEAL_TRANSITION = {
  duration: 0.65,
  ease: [0.76, 0, 0.24, 1],
} as const;

// Outer layer: a clip-path wipe in the direction of travel.
// The outgoing layer stays fully clipped-open underneath, then fades out.
const layerVariants: Variants = {
  enter: (direction: 1 | -1) => ({
    clipPath: direction > 0 ? "inset(100% 0% 0% 0%)" : "inset(0% 0% 100% 0%)",
  }),
  center: {
    clipPath: "inset(0% 0% 0% 0%)",
    opacity: 1,
    transition: REVEAL_TRANSITION,
  },
  exit: {
    clipPath: "inset(0% 0% 0% 0%)",
    opacity: 0,
    transition: {
      clipPath: { duration: 0 },
      opacity: { duration: 0.35, delay: 0.3, ease: "easeOut" },
    },
  },
};

// Inner layer: image settles from zoomed + blurred (parallax),
// and the outgoing image drifts away, dims and blurs.
const imageVariants: Variants = {
  enter: (direction: 1 | -1) => ({
    y: direction > 0 ? "14%" : "-14%",
    scale: 1.18,
    filter: "blur(10px) brightness(1)",
  }),
  center: {
    y: "0%",
    scale: 1,
    filter: "blur(0px) brightness(1)",
    transition: { ...REVEAL_TRANSITION, duration: 0.8 },
  },
  exit: (direction: 1 | -1) => ({
    y: direction > 0 ? "-10%" : "10%",
    scale: 1.06,
    filter: "blur(6px) brightness(0.75)",
    transition: REVEAL_TRANSITION,
  }),
};

// Used until an image reports its real size. og:image is almost always 1.91:1.
const DEFAULT_ASPECT = 1200 / 630;

// Very wide images would otherwise make the frame a thin strip.
const MIN_HEIGHT = 120;

export const ImagePortal: React.FC<ImagePortalProps> = ({
  activeId,
  direction,
  previews,
  maxWidth,
  maxHeight,
  x,
  y,
}) => {
  const [midX, setMidX] = useState<number>(() =>
    typeof window === "undefined" ? 0 : window.innerWidth / 2,
  );

  useEffect(() => {
    const updateMidX = () => setMidX(window.innerWidth / 2);
    updateMidX();
    window.addEventListener("resize", updateMidX, { passive: true });
    return () => window.removeEventListener("resize", updateMidX);
  }, []);

  // Base smooth cursor tracking
  const baseSpringX = useSpring(x, CURSOR_SPRING);
  const springY = useSpring(y, CURSOR_SPRING);

  // Horizontal velocity (px/s) from raw cursor X
  const velocityX = useVelocity(x);

  // Mid-screen directional offset:
  // - At/left of middle & moving right (vx > 0) -> curves/shifts left (-px)
  // - Past middle & moving left (vx < 0) -> curves/shifts right (+px)
  const rawMidOffset = useTransform([x, velocityX], ([latestX, vx]) => {
    const posX = Number(latestX) || 0;
    const velX = Number(vx) || 0;

    if (posX <= midX && velX > 40) {
      const speedFactor = Math.min(1, (velX - 40) / 1400);
      return -28 * speedFactor;
    }

    if (posX > midX && velX < -40) {
      const speedFactor = Math.min(1, (Math.abs(velX) - 40) / 1400);
      return 28 * speedFactor;
    }

    return 0;
  });

  const midOffsetSpring = useSpring(rawMidOffset, CURVE_SPRING);
  const springX = useTransform(
    [baseSpringX, midOffsetSpring],
    ([bx, offset]) => Number(bx) + Number(offset),
  );

  // Smooth bank/curve rotation driven by horizontal velocity + mid-screen direction
  const rawRotate = useTransform([x, velocityX], ([latestX, vx]) => {
    const posX = Number(latestX) || 0;
    const velX = Number(vx) || 0;
    const clampedVel = Math.max(-1800, Math.min(1800, velX));
    let angle = (clampedVel / 1800) * 7; // up to ±7deg tilt

    if (posX <= midX && velX > 40) {
      angle -= 3.5 * Math.min(1, (velX - 40) / 1400);
    } else if (posX > midX && velX < -40) {
      angle += 3.5 * Math.min(1, (Math.abs(velX) - 40) / 1400);
    }

    return Math.max(-10, Math.min(10, angle));
  });

  const rotateSpring = useSpring(rawRotate, CURVE_SPRING);

  const previewsById = useMemo(
    () => new Map(previews.map((preview) => [preview.id, preview])),
    [previews],
  );

  // `displayId` keeps showing the last hovered item while the frame fades
  // out, so the content doesn't blank before the exit animation finishes.
  const [displayId, setDisplayId] = useState<string | null>(activeId);

  useEffect(() => {
    if (activeId) setDisplayId(activeId);
  }, [activeId]);

  const [aspects, setAspects] = useState<Record<string, number>>({});

  const handleImageLoad = (
    id: string,
    event: React.SyntheticEvent<HTMLImageElement>,
  ) => {
    const { naturalWidth, naturalHeight } = event.currentTarget;
    if (!naturalWidth || !naturalHeight) return;

    const aspect = naturalWidth / naturalHeight;
    setAspects((previous) =>
      previous[id] === aspect ? previous : { ...previous, [id]: aspect },
    );
  };

  if (typeof document === "undefined") return null;

  const isOpen = activeId !== null;
  const display = displayId ? previewsById.get(displayId) : undefined;
  const source = display ? (display.image ?? display.fallback) : null;

  const aspect =
    (display && aspects[display.id]) ||
    (source ? source.width / source.height : DEFAULT_ASPECT);

  const frameHeight = Math.min(
    maxHeight,
    Math.max(MIN_HEIGHT, Math.round(maxWidth / aspect)),
  );

  return createPortal(
    <motion.div
      style={{ x: springX, y: springY, rotate: rotateSpring }}
      className="pointer-events-none fixed top-0 left-0 z-50 hidden will-change-transform md:block"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={
          isOpen ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.96 }
        }
        transition={
          isOpen
            ? { duration: 0.28, ease: EASE_IN }
            : { duration: 0.22, ease: EASE_OUT }
        }
        style={{ transformOrigin: "center" }}
      >
        <Frame className="rounded-[20px]!">
          <div
            style={{ width: `${maxWidth}px` }}
            className="border-border/60 bg-background overflow-hidden rounded-2xl border"
          >
            <BrowserWindow
              variant="compact"
              title={display?.title ?? "New tab"}
              url={display?.href}
            />

            <motion.div
              initial={false}
              animate={{ height: frameHeight }}
              transition={HEIGHT_SPRING}
              className="bg-card relative overflow-hidden"
            >
              <AnimatePresence initial={false} custom={direction}>
                {display && (
                  <motion.div
                    key={display.id}
                    custom={direction}
                    variants={layerVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    className="absolute inset-0 will-change-[clip-path]"
                  >
                    <motion.div
                      custom={direction}
                      variants={imageVariants}
                      className="size-full will-change-transform"
                    >
                      <CustomImage
                        showStatus
                        src={source?.src}
                        fallbackSrc={display.fallback?.src ?? null}
                        width={source?.width ?? 1200}
                        height={source?.height ?? 630}
                        sizes={`${maxWidth}px`}
                        alt={display.title}
                        loading="eager"
                        onLoad={(event) => handleImageLoad(display.id, event)}
                        className="size-full object-cover object-top"
                      />
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        </Frame>
      </motion.div>
    </motion.div>,
    document.body,
  );
};
