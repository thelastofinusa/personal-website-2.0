"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import type React from "react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { toast } from "../reusable/shadcn/toast";

type CursorVariant = "default" | "interactive" | "input";

interface IInputBox {
  left: number;
  top: number;
  width: number;
  height: number;
  radius: string;
}

interface ICursorContextType {
  variant: CursorVariant;
  setVariant: (value: CursorVariant) => void;
  showDefaultCursor: boolean;
  setShowDefaultCursor: (value: boolean) => void;
}

const INPUT_SELECTOR = 'input, textarea, [contenteditable="true"]';
const INTERACTIVE_SELECTOR =
  'a, button, select, [role="button"], [data-cursor="interactive"]';
const MOBILE_BREAKPOINT_QUERY = "(max-width: 767px)";
const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";

const CursorContext = createContext<ICursorContextType | null>(null);

export const useCursor = () => {
  const context = useContext(CursorContext);
  if (!context) {
    throw new Error("useCursor must be used within a CursorProvider");
  }
  return context;
};

interface ICursorOverlayProps {
  x: ReturnType<typeof useMotionValue<number>>;
  y: ReturnType<typeof useMotionValue<number>>;
  visible: boolean;
  variant: CursorVariant;
  inputBox: IInputBox | null;
}

const CursorOverlay: React.FC<ICursorOverlayProps> = ({
  x,
  y,
  visible,
  variant,
  inputBox,
}) => {
  const ringX = useSpring(x, { stiffness: 350, damping: 28, mass: 0.5 });
  const ringY = useSpring(y, { stiffness: 350, damping: 28, mass: 0.5 });

  const isHighlighted = variant === "interactive" || variant === "input";
  const isInputBoxActive = variant === "input" && inputBox !== null;
  const color = isHighlighted ? "var(--primary)" : "var(--foreground)";

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-9999 overflow-hidden"
    >
      {/* Outer ring -> wraps the full input rect and matches its computed border-radius */}
      <motion.div
        style={
          isInputBoxActive
            ? {
                translateX: inputBox.left,
                translateY: inputBox.top,
                x: 0,
                y: 0,
                borderColor: color,
              }
            : {
                translateX: ringX,
                translateY: ringY,
                x: "-50%",
                y: "-50%",
                borderColor: color,
              }
        }
        animate={{
          opacity: visible ? 1 : 0,
          width: isInputBoxActive
            ? inputBox.width
            : variant === "interactive"
              ? 40
              : 30,
          height: isInputBoxActive
            ? inputBox.height
            : variant === "interactive"
              ? 40
              : 30,
          borderRadius: isInputBoxActive ? inputBox.radius : "9999px",
        }}
        transition={{
          opacity: { duration: 0.15 },
          width: { type: "spring", stiffness: 380, damping: 28 },
          height: { type: "spring", stiffness: 380, damping: 28 },
          borderRadius: { duration: 0.15 },
        }}
        className="border-[1.5px] bg-transparent transition-colors duration-150"
      />

      {/* Center dot */}
      <motion.div
        style={{
          translateX: x,
          translateY: y,
          x: "-50%",
          y: "-50%",
          backgroundColor: color,
        }}
        animate={{
          opacity: visible ? 1 : 0,
          scale: isHighlighted ? 0.8 : 1,
          width: 7,
          height: 7,
        }}
        transition={{
          opacity: { duration: 0.15 },
          scale: { type: "spring", stiffness: 500, damping: 30 },
        }}
        className="fixed top-0 left-0 rounded-full transition-colors duration-150"
      />
    </div>,
    document.body,
  );
};

interface ICursorProviderProps {
  children: React.ReactNode;
}

export const CursorProvider: React.FC<ICursorProviderProps> = ({
  children,
}) => {
  const [mounted, setMounted] = useState(false);
  const [canUseCustomCursor, setCanUseCustomCursor] = useState(false);
  const [visible, setVisible] = useState(false);
  const [variant, setVariant] = useState<CursorVariant>("default");
  const [inputBox, setInputBox] = useState<IInputBox | null>(null);
  const [showDefaultCursor, setShowDefaultCursor] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  useEffect(() => {
    setMounted(true);

    const pointerQuery = window.matchMedia(FINE_POINTER_QUERY);
    const mobileQuery = window.matchMedia(MOBILE_BREAKPOINT_QUERY);

    const updateCapability = () => {
      const enabled = pointerQuery.matches && !mobileQuery.matches;
      setCanUseCustomCursor(enabled);

      if (!enabled) {
        setVisible(false);
        setInputBox(null);
        setVariant("default");
      }
    };

    updateCapability();
    pointerQuery.addEventListener("change", updateCapability);
    mobileQuery.addEventListener("change", updateCapability);

    return () => {
      pointerQuery.removeEventListener("change", updateCapability);
      mobileQuery.removeEventListener("change", updateCapability);
    };
  }, []);

  useEffect(() => {
    if (!canUseCustomCursor || showDefaultCursor) return;

    const styleEl = document.createElement("style");
    styleEl.setAttribute("data-hide-default-cursor", "true");
    styleEl.textContent = `*, *::before, *::after { cursor: none !important; }`;
    document.head.appendChild(styleEl);

    return () => {
      styleEl.remove();
    };
  }, [canUseCustomCursor, showDefaultCursor]);

  const syncTargetVariant = useCallback((target: EventTarget | null) => {
    if (!(target instanceof Element)) {
      setVariant("default");
      setInputBox(null);
      return;
    }

    const inputEl = target.closest(INPUT_SELECTOR);
    if (inputEl instanceof HTMLElement) {
      const rect = inputEl.getBoundingClientRect();
      const { borderRadius } = getComputedStyle(inputEl);
      setInputBox({
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
        radius: borderRadius || "0px",
      });
      setVariant("input");
      return;
    }

    setInputBox(null);

    if (target.closest(INTERACTIVE_SELECTOR)) {
      setVariant("interactive");
      return;
    }

    setVariant("default");
  }, []);

  useEffect(() => {
    if (!canUseCustomCursor) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) {
        return;
      }

      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.key.toLowerCase() === "c") {
        const next = !showDefaultCursor;
        setShowDefaultCursor(next);
        toast.add({
          type: "success",
          title: next ? "Default cursor shown" : "Default cursor hidden",
          description: next
            ? "Press C again to hide the system cursor."
            : "Press C to show the system cursor.",
        });
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [canUseCustomCursor, showDefaultCursor]);

  useEffect(() => {
    if (!canUseCustomCursor) return;

    const handleMouseMove = (event: MouseEvent) => {
      mouseX.set(event.clientX);
      mouseY.set(event.clientY);
      setVisible(true);
      syncTargetVariant(event.target);
    };

    const handleMouseOver = (event: MouseEvent) => {
      syncTargetVariant(event.target);
    };

    const handleMouseLeaveWindow = () => {
      setVisible(false);
      setInputBox(null);
    };

    const handleMouseEnterWindow = (event: MouseEvent) => {
      mouseX.set(event.clientX);
      mouseY.set(event.clientY);
      setVisible(true);
      syncTargetVariant(event.target);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mouseover", handleMouseOver, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeaveWindow);
    document.addEventListener("mouseenter", handleMouseEnterWindow);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseover", handleMouseOver);
      document.removeEventListener("mouseleave", handleMouseLeaveWindow);
      document.removeEventListener("mouseenter", handleMouseEnterWindow);
    };
  }, [canUseCustomCursor, mouseX, mouseY, syncTargetVariant]);

  return (
    <CursorContext.Provider
      value={{
        variant,
        setVariant,
        showDefaultCursor,
        setShowDefaultCursor,
      }}
    >
      {children}
      {mounted && canUseCustomCursor && (
        <CursorOverlay
          x={mouseX}
          y={mouseY}
          visible={visible}
          variant={variant}
          inputBox={inputBox}
        />
      )}
    </CursorContext.Provider>
  );
};
