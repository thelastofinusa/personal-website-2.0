"use client";

import { useMotionValue } from "motion/react";
import dynamic from "next/dynamic";
import type React from "react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePeekShortcut } from "@/hooks/use-peek-shortcut";
import type {
  IImagePreviewContextType,
  IImagePreviewProviderProps,
} from "@/types";
import { useSoundFx } from "./sound-fx";

const ImagePreviewContext = createContext<IImagePreviewContextType | null>(
  null,
);

export const useImagePreview = () => {
  const context = useContext(ImagePreviewContext);
  if (!context) {
    throw new Error(
      "useImagePreview must be used within a ImagePreviewProvider",
    );
  }
  return context;
};

// The portal chunk is only downloaded after the first hover on a
// hover-capable desktop viewport. Touch/mobile never loads or mounts it.
const LazyImagePortal = dynamic(
  () => import("./preview-portal").then((mod) => mod.ImagePortal),
  { ssr: false, loading: () => null },
);

const CURSOR_OFFSET = 20;

export const ImagePreviewProvider: React.FC<IImagePreviewProviderProps> = ({
  children,
  previews,
  maxWidth = 380,
  maxHeight = 360,
}) => {
  const { play } = useSoundFx();
  const { canPeek } = usePeekShortcut();

  const [activeId, setActiveId] = useState<string | null>(null);

  // 1 = the hovered row is below the previous one (images slide up),
  // -1 = it is above (images slide down).
  const [direction, setDirection] = useState<1 | -1>(1);
  const lastTopRef = useRef<number | null>(null);

  // Stays true after the first hover so the portal remains mounted and can
  // play its exit animation instead of vanishing.
  const [portalRequested, setPortalRequested] = useState(false);

  // Cursor position lives in motion values, never in React state: moving the
  // mouse must not re-render anything.
  const mouseX = useMotionValue(-maxWidth);
  const mouseY = useMotionValue(-200);

  const handleMouseEnter = useCallback(
    (id: string, event?: React.MouseEvent) => {
      play("hover");

      if (!canPeek) return;

      if (event) {
        mouseX.set(event.clientX + CURSOR_OFFSET);
        mouseY.set(event.clientY + CURSOR_OFFSET);

        // Compare page positions (not mouse positions) so scrolling between
        // two hovers can't flip the direction.
        const top =
          event.currentTarget.getBoundingClientRect().top + window.scrollY;
        if (lastTopRef.current !== null && top !== lastTopRef.current) {
          setDirection(top > lastTopRef.current ? 1 : -1);
        }
        lastTopRef.current = top;
      }

      setPortalRequested(true);
      setActiveId(id);
    },
    [canPeek, play, mouseX, mouseY],
  );

  const handleMouseLeave = useCallback(() => {
    setActiveId(null);
  }, []);

  // Track the cursor only while something is hovered.
  useEffect(() => {
    if (activeId === null) return;

    const handleMouseMove = (event: MouseEvent) => {
      mouseX.set(event.clientX + CURSOR_OFFSET);
      mouseY.set(event.clientY + CURSOR_OFFSET);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [activeId, mouseX, mouseY]);

  return (
    <ImagePreviewContext.Provider
      value={{ handleMouseEnter, handleMouseLeave }}
    >
      {children}
      {canPeek && portalRequested && (
        <LazyImagePortal
          activeId={activeId}
          direction={direction}
          previews={previews}
          maxWidth={maxWidth}
          maxHeight={maxHeight}
          x={mouseX}
          y={mouseY}
        />
      )}
    </ImagePreviewContext.Provider>
  );
};
