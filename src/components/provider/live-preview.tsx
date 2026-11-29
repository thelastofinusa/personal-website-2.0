/** biome-ignore-all lint/correctness/useExhaustiveDependencies: just ignore */
/** biome-ignore-all lint/suspicious/noExplicitAny: just ignore */
"use client";

import { useDragControls, useMotionValue } from "motion/react";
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
import { createPortal } from "react-dom";
import { ChevronExpandY, Minus, Xmark } from "reicon-react";
import type { WindowTrafficButton } from "@/components/shared/browser-window";
import { useMediaQuery } from "@/hooks/use-media-query";
import type { ProjectsListQueryResult } from "~/sanity.types";
import { useSoundFx } from "./sound-fx";

const LazyLivePreviewWindow = dynamic(
  () => import("./live-preview-window").then((mod) => mod.LivePreviewWindow),
  { ssr: false },
);

interface ILivePreviewContextType {
  currentProject: ProjectsListQueryResult[number] | null;
  openPreview: (
    project: ProjectsListQueryResult[number],
    anchor?: DOMRect,
    projects?: ProjectsListQueryResult,
    e?: React.MouseEvent | MouseEvent,
  ) => void;
  closePreview: () => void;
}

interface LivePreviewProviderProps extends React.PropsWithChildren {
  projects?: ProjectsListQueryResult;
}

const LivePreviewContext = createContext<ILivePreviewContextType | null>(null);

export const useLivePreview = () => {
  const context = useContext(LivePreviewContext);
  if (!context) {
    throw new Error("useLivePreview must be used within a LivePreviewProvider");
  }
  return context;
};

export const LivePreviewProvider: React.FC<LivePreviewProviderProps> = ({
  children,
  projects = [],
}) => {
  const [mounted, setMounted] = useState(false);
  const [project, setProject] = useState<
    ProjectsListQueryResult[number] | null
  >(null);
  const { play } = useSoundFx();
  const [projectsList, setProjectsList] =
    useState<ProjectsListQueryResult>(projects);
  const [expanded, setExpanded] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [iframeSlow, setIframeSlow] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const dragControls = useDragControls();
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const isDesktop = useMediaQuery("(min-width: 768px)");
  const slowTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (projects.length > 0) {
      setProjectsList(projects);
    }
  }, [projects]);

  const closePreview = useCallback(() => {
    setProject(null);
    setExpanded(false);
    setIsMinimized(false);
    setIframeLoaded(false);
    setIframeSlow(false);
    setIsDragging(false);
    play("close");
    if (slowTimerRef.current) clearTimeout(slowTimerRef.current);
  }, [play]);

  const minimizePreview = useCallback(() => {
    setIsMinimized(true);
    play("queued");
  }, [play]);

  const restorePreview = useCallback(() => {
    setIsMinimized(false);
    play("expand");
  }, [play]);

  const openPreview = useCallback(
    (
      nextProject: ProjectsListQueryResult[number],
      _nextAnchor?: DOMRect,
      overrideProjects?: ProjectsListQueryResult,
    ) => {
      if (!isDesktop) return;

      const list =
        overrideProjects && overrideProjects.length > 0
          ? overrideProjects
          : projects.length > 0
            ? projects
            : [nextProject];

      setProjectsList(list);
      setProject(nextProject);
      setExpanded(false);
      setIsMinimized(false);
      setIframeLoaded(false);
      setIframeSlow(false);
      setIsDragging(false);

      if (slowTimerRef.current) clearTimeout(slowTimerRef.current);
      if (nextProject.url && nextProject.embeddable !== false) {
        slowTimerRef.current = setTimeout(() => setIframeSlow(true), 10000);
      }
    },
    [isDesktop, projects],
  );

  const navigateToProject = useCallback(
    (nextProject: ProjectsListQueryResult[number]) => {
      setProject(nextProject);
      setIsMinimized(false);
      setIframeLoaded(false);
      setIframeSlow(false);

      if (slowTimerRef.current) clearTimeout(slowTimerRef.current);
      if (nextProject.url && nextProject.embeddable !== false) {
        slowTimerRef.current = setTimeout(() => setIframeSlow(true), 4000);
      }
    },
    [],
  );

  const currentProjectIndex = project
    ? projectsList.findIndex((p) => p.url === project.url)
    : -1;
  const hasPrev = currentProjectIndex > 0;
  const hasNext =
    currentProjectIndex !== -1 && currentProjectIndex < projectsList.length - 1;

  const handlePrev = useCallback(() => {
    if (hasPrev) {
      navigateToProject(projectsList[currentProjectIndex - 1]);
    }
  }, [hasPrev, projectsList, currentProjectIndex, navigateToProject]);

  const handleNext = useCallback(() => {
    if (hasNext) {
      navigateToProject(projectsList[currentProjectIndex + 1]);
    }
  }, [hasNext, projectsList, currentProjectIndex, navigateToProject]);

  const handleReload = useCallback(() => {
    setIframeLoaded(false);
    setReloadKey((prev) => prev + 1);
  }, []);

  const handleOpenExternal = useCallback(() => {
    if (!project?.url) return;
    window.open(project.url, "_blank", "noopener,noreferrer");
    closePreview();
  }, [project?.url, closePreview]);

  const handleHeaderPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (expanded) return;
    const target = e.target as HTMLElement;
    if (target.closest("button") || target.closest("a")) return;
    dragControls.start(e);
  };

  useEffect(() => {
    if (!isDesktop && project) closePreview();
  }, [isDesktop, project, closePreview]);

  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closePreview();
      } else if (event.key === "ArrowLeft") {
        handlePrev();
      } else if (event.key === "ArrowRight") {
        handleNext();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [project, closePreview, handlePrev, handleNext]);

  const windowButtons: readonly WindowTrafficButton[] = [
    {
      label: "Close preview",
      title: "Close",
      className: "border-[#e0443e] bg-[#ff5f57]",
      icon: (
        <Xmark className="size-2 stroke-2 text-black opacity-0 transition-opacity group-hover/btn:opacity-100" />
      ),
      onClick: closePreview,
    },
    {
      label: "Minimize preview",
      title: "Minimize",
      className: "border-[#d89e24] bg-[#febc2e]",
      icon: (
        <Minus className="size-2 stroke-2 text-black opacity-0 transition-opacity group-hover/btn:opacity-100" />
      ),
      onClick: minimizePreview,
    },
    {
      label: expanded ? "Restore size" : "Expand preview",
      title: expanded ? "Restore size" : "Expand",
      className: "border-[#1aab29] bg-[#28c840]",
      icon: (
        <ChevronExpandY className="size-2 -rotate-45 stroke-2 text-black opacity-0 transition-opacity group-hover/btn:opacity-100" />
      ),
      onClick: () => {
        play(expanded ? "collapse" : "expand");
        setExpanded((prev) => !prev);
      },
    },
  ];

  return (
    <LivePreviewContext.Provider
      value={{ currentProject: project, openPreview, closePreview }}
    >
      {children}
      {mounted &&
        project &&
        createPortal(
          <LazyLivePreviewWindow
            project={project}
            expanded={expanded}
            isMinimized={isMinimized}
            iframeLoaded={iframeLoaded}
            iframeSlow={iframeSlow}
            reloadKey={reloadKey}
            isDragging={isDragging}
            setIsDragging={setIsDragging}
            setIframeLoaded={setIframeLoaded}
            dragControls={dragControls}
            x={x}
            y={y}
            closePreview={closePreview}
            restorePreview={restorePreview}
            handlePrev={handlePrev}
            handleNext={handleNext}
            handleReload={handleReload}
            handleOpenExternal={handleOpenExternal}
            handleHeaderPointerDown={handleHeaderPointerDown}
            hasPrev={hasPrev}
            hasNext={hasNext}
            windowButtons={windowButtons}
          />,
          document.body,
        )}
    </LivePreviewContext.Provider>
  );
};
