"use client";

import type { MotionValue } from "motion/react";
import { AnimatePresence, motion, type useDragControls } from "motion/react";
import type { Route } from "next";
import Link from "next/link";
import React, { useEffect } from "react";
import { SquareTopDown } from "reicon-react";
import {
  BrowserWindow,
  type WindowTrafficButton,
} from "@/components/shared/browser-window";
import { siteConfig } from "@/config/site.config";
import { cn } from "@/lib/utils";
import type { ProjectsListQueryResult } from "~/sanity.types";
import { Button } from "../reusable/shadcn/button";
import { Skeleton } from "../reusable/shadcn/skeleton";
import { FadeLine } from "../shared/fade-line";

type DragControls = ReturnType<typeof useDragControls>;
type MotionValueNum = MotionValue<number>;

interface LivePreviewWindowProps {
  project: ProjectsListQueryResult[number];
  expanded: boolean;
  isMinimized: boolean;
  iframeLoaded: boolean;
  iframeSlow: boolean;
  reloadKey: number;
  isDragging: boolean;
  setIsDragging: (next: boolean) => void;
  setIframeLoaded: (next: boolean) => void;
  dragControls: DragControls;
  x: MotionValueNum;
  y: MotionValueNum;
  closePreview: () => void;
  restorePreview: () => void;
  handlePrev: () => void;
  handleNext: () => void;
  handleReload: () => void;
  handleOpenExternal: () => void;
  handleHeaderPointerDown: (e: React.PointerEvent<HTMLDivElement>) => void;
  hasPrev: boolean;
  hasNext: boolean;
  windowButtons: readonly WindowTrafficButton[];
}

const WINDOW_SPRING = {
  type: "spring" as const,
  stiffness: 280,
  damping: 28,
  mass: 0.9,
};

export const LivePreviewWindow: React.FC<LivePreviewWindowProps> = ({
  project,
  expanded,
  isMinimized,
  iframeLoaded,
  iframeSlow,
  reloadKey,
  isDragging,
  setIsDragging,
  setIframeLoaded,
  dragControls,
  x,
  y,
  closePreview,
  restorePreview,
  handlePrev,
  handleNext,
  handleReload,
  handleOpenExternal,
  handleHeaderPointerDown,
  hasPrev,
  hasNext,
  windowButtons,
}) => {
  const canEmbed = Boolean(project.url) && project.embeddable !== false;
  const pageUrl = project.url || `${siteConfig.url}/projects`;

  // Reset drag translation when expanding so the 6vh / 6vw frame is centered.
  useEffect(() => {
    if (expanded) {
      x.set(0);
      y.set(0);
    }
  }, [expanded, x, y]);

  return (
    <AnimatePresence>
      {project && (
        <React.Fragment key={project.url}>
          {expanded && !isMinimized && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="fixed inset-0 z-80 hidden bg-black/40 backdrop-blur-sm md:block"
              onClick={closePreview}
            />
          )}

          <motion.div
            style={{ x, y }}
            drag={!expanded && !isMinimized}
            dragControls={dragControls}
            dragListener={false}
            dragMomentum={false}
            onDragStart={() => setIsDragging(true)}
            onDragEnd={() => setIsDragging(false)}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{
              opacity: isMinimized ? 0 : 1,
              scale: isMinimized ? 0.05 : 1,
              filter: isMinimized ? "blur(4px)" : "blur(0px)",
            }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={WINDOW_SPRING}
            className={cn(
              "border-border/60 bg-background fixed z-100 hidden flex-col overflow-hidden rounded-2xl border transition-[top,left,width,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] md:flex",
              "shadow-[0_20px_50px_rgba(0,0,0,0.2)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.8)]",
              expanded
                ? "top-[6vh] left-[6vw] h-[88vh] w-[88vw]"
                : "top-[calc(50vh-280px)] left-[calc(50vw-240px)] h-140 w-120",
              isMinimized && "pointer-events-none",
            )}
            role="dialog"
            aria-modal="true"
            aria-label={`Live preview of ${project.name}`}
          >
            <BrowserWindow
              variant="window"
              title={project.name || "Preview"}
              url={pageUrl}
              isDraggable={!expanded}
              onHeaderPointerDown={handleHeaderPointerDown}
              trafficButtons={windowButtons}
              onCloseTab={closePreview}
              onNewTab={handleOpenExternal}
              hasPrev={hasPrev}
              hasNext={hasNext}
              onPrev={handlePrev}
              onNext={handleNext}
              onReload={handleReload}
              isReloading={!iframeLoaded && canEmbed}
              onOpenExternal={handleOpenExternal}
            />

            {/* Viewport */}
            <div className="bg-card relative flex-1">
              {!canEmbed ? (
                <div className="bg-background relative flex size-full flex-col items-center justify-center overflow-hidden p-6">
                  <div className="bg-primary/15 pointer-events-none absolute size-96 animate-pulse rounded-full blur-3xl" />

                  <div className="bg-background relative flex w-full max-w-md flex-col items-start p-8 md:p-10">
                    <FadeLine
                      orientation="horizontal"
                      className="top-0 -mx-6"
                    />
                    <FadeLine
                      orientation="horizontal"
                      className="bottom-0 -mx-6"
                    />
                    <FadeLine orientation="vertical" className="left-0 -my-6" />
                    <FadeLine
                      orientation="vertical"
                      className="right-0 -my-6"
                    />

                    <div className="text-muted-foreground/60 flex w-full items-center justify-between font-mono text-[10px] tracking-widest uppercase">
                      <span>01 / FRAME_RESTRICTED</span>
                      <span className="bg-primary/60 size-1.5 rounded-full" />
                    </div>

                    <h3 className="text-foreground mt-8 font-serif text-3xl font-light tracking-tight md:text-4xl">
                      {project.name}
                    </h3>

                    <p className="text-muted-foreground/80 mt-3 text-xs leading-relaxed font-light">
                      Direct preview blocked by host header policy. Launch the
                      project directly in a primary window.
                    </p>

                    <div className="border-border/40 mt-8 flex w-full items-center justify-between border-t pt-6">
                      <Link
                        href={project.url as Route}
                        target="_blank"
                        rel="noreferrer"
                        onClick={closePreview}
                        className="group text-foreground hover:text-primary inline-flex items-center gap-3 font-mono text-xs tracking-wider transition-colors"
                      >
                        <span className="after:bg-primary relative py-0.5 after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:transition-all after:duration-300 group-hover:after:w-full">
                          LAUNCH PROJECT
                        </span>
                        <SquareTopDown className="text-muted-foreground group-hover:text-primary size-3.5 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </Link>

                      <span className="text-muted-foreground/40 font-mono text-[10px]">
                        SEC_403
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  {!iframeLoaded && (
                    <div className="bg-background absolute inset-0 z-10 overflow-hidden p-8">
                      <div className="mx-auto flex max-w-2xl flex-col gap-6">
                        <div className="flex items-center justify-between">
                          <Skeleton className="h-6 w-24 rounded-full" />
                          <Skeleton className="h-6 w-36 rounded-full" />
                        </div>
                        <Skeleton className="h-44 w-full rounded-2xl" />
                        <div className="grid grid-cols-3 gap-4">
                          <Skeleton className="h-24 rounded-xl" />
                          <Skeleton className="h-24 rounded-xl" />
                          <Skeleton className="h-24 rounded-xl" />
                        </div>
                      </div>

                      {expanded && !iframeSlow && (
                        <div className="border-border/60 bg-background/85 text-muted-foreground absolute bottom-8 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] shadow-sm backdrop-blur">
                          <span className="bg-primary size-1.5 animate-pulse rounded-full" />
                          Preparing {project.name}
                        </div>
                      )}
                    </div>
                  )}

                  {iframeSlow && !iframeLoaded && (
                    <div className="border-border/60 bg-background/95 text-muted-foreground absolute inset-x-0 bottom-0 z-20 flex items-center justify-between gap-3 border-t px-3 py-2 text-xs">
                      <span>This site may not allow being previewed here.</span>
                      <a
                        href={project.url as string}
                        target="_blank"
                        rel="noreferrer"
                        onClick={closePreview}
                        className="text-primary shrink-0 font-medium underline underline-offset-2"
                      >
                        Open in new tab
                      </a>
                    </div>
                  )}

                  <iframe
                    key={`${project.url}-${reloadKey}`}
                    src={project.url as string}
                    title={`Live preview of ${project.name}`}
                    referrerPolicy="no-referrer"
                    onLoad={() => setIframeLoaded(true)}
                    className={cn(
                      "size-full border-0",
                      isDragging && "pointer-events-none",
                    )}
                    sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                  />
                </>
              )}
            </div>
          </motion.div>

          {/* Minimized Dock Floating Button */}
          <AnimatePresence>
            {isMinimized && (
              <motion.div
                initial={{ opacity: 0, scale: 0.5, y: 40 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.5, y: 40 }}
                onClick={restorePreview}
                transition={{
                  type: "spring",
                  stiffness: 300,
                  damping: 25,
                  delay: isMinimized ? 0.15 : 0,
                }}
                className="fixed right-5 bottom-5 z-100"
                aria-label={`Restore live preview of ${project.name}`}
              >
                <Button
                  size="sm"
                  variant="default"
                  aria-label={`Restore live preview of ${project.name}`}
                  className="shadow-[0_10px_30px_rgba(0,0,0,0.15)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.5)]"
                >
                  <span className="relative flex size-2">
                    <span className="absolute inset-0 animate-ping rounded-full bg-white opacity-75" />
                    <span className="relative size-2 rounded-full bg-white" />
                  </span>
                  <span className="text-[10px] font-medium">
                    {project.name}
                  </span>
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </React.Fragment>
      )}
    </AnimatePresence>
  );
};
