"use client";

import type React from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

let cachedCanvas: HTMLCanvasElement | null = null;
let cachedCtx: CanvasRenderingContext2D | null = null;

function getCanvas(): CanvasRenderingContext2D {
  if (!cachedCtx) {
    cachedCanvas = document.createElement("canvas");
    const ctx = cachedCanvas.getContext("2d");
    if (!ctx) {
      throw new Error("Failed to get 2d context from canvas");
    }
    cachedCtx = ctx;
  }
  return cachedCtx;
}

interface FontMetricsStyle {
  font: string;
  letterSpacing: string;
}

function measureText(text: string, style: FontMetricsStyle) {
  if (!text) return 0;
  const ctx = getCanvas();
  ctx.font = style.font;
  if ("letterSpacing" in ctx) {
    ctx.letterSpacing = style.letterSpacing;
  }
  return ctx.measureText(text).width;
}

function getComputedFontStyle(el: HTMLElement): FontMetricsStyle {
  const cs = window.getComputedStyle(el);
  return {
    font: `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`,
    letterSpacing: cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing,
  };
}

function debounceWithRAF<Args extends unknown[], Return = void>(
  fn: (...args: Args) => Return,
  delay: number,
): (...args: Args) => void {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  let rafId: number | undefined;

  return (...args: Args): void => {
    if (timeoutId !== undefined) clearTimeout(timeoutId);
    if (rafId !== undefined) cancelAnimationFrame(rafId);

    timeoutId = setTimeout(() => {
      rafId = requestAnimationFrame(() => {
        fn(...args);
      });
    }, delay);
  };
}

function computeTruncated(
  text: string,
  end: number | undefined,
  minEnd: number | undefined,
  containerW: number,
  style: FontMetricsStyle,
  ellipsis: string,
): string {
  if (containerW <= 0) return "";

  // Small buffer prevents subpixel rounding from clipping the final glyph
  const safeW = Math.max(0, containerW - 1);

  if (measureText(text, style) <= safeW) return text;

  // Strategy 1: Fixed end
  if (end !== undefined) {
    const safeEnd = Math.min(end, text.length);
    const endStr = safeEnd > 0 ? text.slice(-safeEnd) : "";
    const endW = measureText(ellipsis + endStr, style);
    const available = safeW - endW;

    if (available <= 0) return ellipsis + endStr;

    let lo = 0;
    let hi = text.length - safeEnd;
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2);
      if (measureText(text.slice(0, mid), style) <= available) lo = mid;
      else hi = mid - 1;
    }

    return text.slice(0, lo) + ellipsis + endStr;
  }

  // Strategy 2: Split evenly (with optional minEnd constraint)
  const ellipsisW = measureText(ellipsis, style);
  const availableForText = safeW - ellipsisW;

  if (availableForText <= 0) return ellipsis;

  const getLengths = (totalChars: number) => {
    if (minEnd !== undefined) {
      const endLen = Math.min(
        text.length,
        Math.max(Math.ceil(totalChars / 2), minEnd),
      );
      const startLen = Math.max(0, totalChars - endLen);
      return { startLen, endLen };
    }
    return {
      startLen: Math.floor(totalChars / 2),
      endLen: Math.ceil(totalChars / 2),
    };
  };

  let lo = 0;
  let hi = text.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    const { startLen, endLen } = getLengths(mid);
    const startStr = text.slice(0, startLen);
    const endStr = endLen > 0 ? text.slice(-endLen) : "";

    if (measureText(startStr + endStr, style) <= availableForText) lo = mid;
    else hi = mid - 1;
  }

  const { startLen, endLen } = getLengths(lo);
  const startStr = text.slice(0, startLen);
  const endStr = endLen > 0 ? text.slice(-endLen) : "";

  return startStr + ellipsis + endStr;
}

type BaseProps = React.ComponentPropsWithoutRef<"span"> & {
  children: string;
  ellipsis?: string;
};

export type MiddleTruncationProps = BaseProps &
  (
    | { end: number; minEnd?: never }
    | { minEnd: number; end?: never }
    | { end?: never; minEnd?: never }
  );

export function MiddleTruncation({
  className,
  children,
  end,
  minEnd,
  ellipsis = "...",
  ...props
}: MiddleTruncationProps) {
  const containerRef = useRef<HTMLSpanElement>(null);
  const [displayed, setDisplayed] = useState<string>(children);

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let cancelled = false;

    const recalculate = (width?: number) => {
      if (cancelled || !el) return;
      const measuredW = width ?? el.getBoundingClientRect().width;
      const style = getComputedFontStyle(el);
      setDisplayed(
        computeTruncated(children, end, minEnd, measuredW, style, ellipsis),
      );
    };

    const debouncedRecalculate = debounceWithRAF(recalculate, 100);

    const ro = new ResizeObserver(([entry]) => {
      debouncedRecalculate(entry.contentRect.width);
    });

    recalculate();
    ro.observe(el);

    document.fonts?.ready.then(() => {
      recalculate();
    });

    return () => {
      cancelled = true;
      ro.disconnect();
    };
  }, [children, end, minEnd, ellipsis]);

  return (
    <span
      ref={containerRef}
      className={cn(
        "block w-full min-w-0 overflow-hidden whitespace-nowrap",
        className,
      )}
      title={children}
      {...props}
    >
      {displayed}
    </span>
  );
}
