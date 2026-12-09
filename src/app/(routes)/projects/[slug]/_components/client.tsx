"use client";

import { cn } from "cn";
import { ArrowUpRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { Route } from "next";
import Link from "next/link";
import type React from "react";
import { useState } from "react";
import { ArrowLeft5, ArrowRight5 } from "reicon-react";
import { useSoundFx } from "@/components/provider/sound-fx";
import { MiddleTruncation } from "@/components/reusable/chanhdai/middle-truncation";
import { Frame } from "@/components/reusable/reui/frame";
import { Badge } from "@/components/reusable/shadcn/badge";
import { buttonVariants } from "@/components/reusable/shadcn/button";
import { ContactComp } from "@/components/shared/contact";
import { Container } from "@/components/shared/container";
import { CurveThingy } from "@/components/shared/curve-thingy";
import { Eyebrow } from "@/components/shared/eyebrow";
import { FadeLine } from "@/components/shared/fade-line";
import { CustomImage } from "@/components/shared/image";
import { ImageLightbox } from "@/components/shared/lightbox";
import { TextContent } from "@/components/shared/text-content";
import { workItemVariants } from "@/constants/variants";
import { formatDate } from "@/lib/utils";
import type {
  IProjectDetail,
  ProjectNeighbour,
} from "@/sanity/queries/project.query";

const REVEAL = {
  variants: workItemVariants,
  initial: "hidden" as const,
  whileInView: "visible" as const,
  viewport: { once: true, margin: "-50px" },
};

type GalleryItem = IProjectDetail["gallery"][number];

/**
 * Strips common Markdown syntax from a string so it can be safely rendered as
 * plain text (e.g. in the QuickHero description). Not a full parser — good
 * enough for short single-paragraph project descriptions.
 */
function stripMarkdown(text: string): string {
  return (
    text
      // Code blocks
      .replace(/```[\s\S]*?```/g, "")
      // Inline code
      .replace(/`([^`]*)`/g, "$1")
      // Headings
      .replace(/^#{1,6}\s+/gm, "")
      // Bold / italic
      .replace(/\*\*([^*]*)\*\*/g, "$1")
      .replace(/\*([^*]*)\*/g, "$1")
      .replace(/__([^_]*)__/g, "$1")
      .replace(/_([^_]*)_/g, "$1")
      // Strikethrough
      .replace(/~~([^~]*)~~/g, "$1")
      // Links — keep text, drop URL
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      // Images — keep alt text, drop URL
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
      // Blockquotes
      .replace(/^>\s+/gm, "")
      // List markers
      .replace(/^[*\-+]\s+/gm, "")
      .replace(/^\d+\.\s+/gm, "")
      // Horizontal rules
      .replace(/^[-*_]{3,}\s*$/gm, "")
      // Collapse newlines / whitespace
      .replace(/\s+/g, " ")
      .trim()
  );
}

/* -------------------------------------------------------------------------- */
/*  Shared building blocks                                                     */
/* -------------------------------------------------------------------------- */

const getFacts = (project: IProjectDetail) =>
  [
    {
      label: "Status",
      value: project.status ? (
        <span className="flex items-center gap-2">
          <span
            className={cn(
              "size-1.5 rounded-full",
              project.status === "Live"
                ? "bg-primary"
                : "bg-muted-foreground/50",
            )}
          />
          {project.status}
        </span>
      ) : null,
    },
    { label: "Date", value: project.date ? formatDate(project.date) : null },
    { label: "Role", value: project.role },
    { label: "Duration", value: project.duration },
    { label: "Type", value: project.category },
  ].filter((fact) => Boolean(fact.value));

const SectionHeader: React.FC<{ title: string; count?: number }> = ({
  title,
  count,
}) => (
  <div className="flex items-center gap-3 pb-6">
    <span className="font-serif text-xs font-medium tracking-[0.08em] lowercase">
      {title}
    </span>
    {count !== undefined && (
      <span className="text-muted-foreground/60 font-mono text-[11px]">
        ({count})
      </span>
    )}
    <span className="bg-border/70 h-px flex-1" />
  </div>
);

const Block: React.FC<{
  title: string;
  count?: number;
  children: React.ReactNode;
}> = ({ title, count, children }) => (
  <motion.section custom={0} {...REVEAL}>
    <SectionHeader title={title} count={count} />
    {children}
  </motion.section>
);

const ExternalAction: React.FC<{
  href: string;
  label: string;
  variant: "default" | "outline";
  block?: boolean;
}> = ({ href, label, variant, block }) => (
  <Link
    href={href as Route}
    target="_blank"
    rel="noreferrer"
    className={cn(
      buttonVariants({
        variant,
        size: "lg",
        className: block
          ? "w-full justify-between pl-5!"
          : "justify-between gap-3 pl-5!",
      }),
    )}
  >
    <span>{label}</span>
    <ArrowUpRight />
  </Link>
);

const GalleryFigure: React.FC<{
  item: GalleryItem;
  index: number;
  onOpen: (index: number) => void;
  sizes: string;
  aspect?: string;
  className?: string;
}> = ({ item, index, onOpen, sizes, aspect = "aspect-16/10", className }) => {
  const { play } = useSoundFx();

  return (
    <motion.figure
      custom={index}
      {...REVEAL}
      className={cn("flex flex-col gap-3", className)}
    >
      <button
        type="button"
        onClick={() => {
          play("forward");
          onOpen(index);
        }}
        aria-label={`Open image: ${item.alt}`}
        className="group block text-left"
      >
        <Frame
          variant="inverse"
          className="rounded-2xl transition-transform duration-500 ease-out group-hover:-translate-y-0.5"
        >
          <div className="border-border/50 bg-muted/20 relative overflow-hidden rounded-[16px]! border">
            <CustomImage
              src={item.image}
              alt={item.alt}
              width={item.width}
              height={item.height}
              sizes={sizes}
              className={cn(
                "h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]",
                aspect,
              )}
            />
          </div>
        </Frame>
      </button>

      {item.caption && (
        <figcaption className="text-muted-foreground px-1 text-xs font-light">
          {item.caption}
        </figcaption>
      )}
    </motion.figure>
  );
};

const GalleryLightbox: React.FC<{
  gallery: GalleryItem[];
  index: number | null;
  onClose: () => void;
}> = ({ gallery, index, onClose }) => (
  <AnimatePresence>
    {index !== null && (
      <ImageLightbox
        images={gallery.map((item) => ({ url: item.image, alt: item.alt }))}
        initialIndex={index}
        onClose={onClose}
      />
    )}
  </AnimatePresence>
);

const ProjectPagination: React.FC<{
  previousProject: ProjectNeighbour;
  nextProject: ProjectNeighbour;
}> = ({ previousProject, nextProject }) => {
  const { play } = useSoundFx();

  if (!previousProject && !nextProject) return null;

  return (
    <Container size="md">
      <nav
        aria-label="Project pagination"
        className="grid grid-cols-1 gap-6 border-t pt-6 md:grid-cols-2"
      >
        {previousProject && (
          <Link
            href={`/projects/${previousProject.slug}`}
            onClick={() => play("back")}
            className="group hover:border-primary flex min-w-0 flex-col gap-2 rounded-md border p-6 transition-colors"
          >
            <Eyebrow label="Previous Project" icon={ArrowLeft5} />

            <MiddleTruncation className="group-hover:text-primary line-clamp-1 font-serif text-base font-medium transition-colors">
              {previousProject.name}
            </MiddleTruncation>
          </Link>
        )}

        {nextProject && (
          <Link
            href={`/projects/${nextProject.slug}`}
            onClick={() => play("forward")}
            className={cn(
              "group hover:border-primary flex min-w-0 flex-col items-end gap-2 rounded-md border p-6 text-right transition-colors",
              !previousProject && "md:col-start-2",
            )}
          >
            <Eyebrow label="Next Project" icon={ArrowRight5} reverse />

            <MiddleTruncation className="group-hover:text-primary line-clamp-1 font-serif text-base font-medium transition-colors">
              {nextProject.name}
            </MiddleTruncation>
          </Link>
        )}
      </nav>
    </Container>
  );
};

/* -------------------------------------------------------------------------- */
/*  Page                                                                       */
/* -------------------------------------------------------------------------- */

/**
 * Layout: split screen, no QuickHero, wrapped in CurveThingy.
 * Left: a panel that stays pinned (back link, title, tagline, links, facts,
 * stack). Right: the case study scrolls (cover image, overview, highlights,
 * story, gallery). On small screens the panel simply sits above the content.
 */
export const ProjectDetailsClient: React.FC<{
  project: IProjectDetail;
  previousProject: ProjectNeighbour;
  nextProject: ProjectNeighbour;
}> = ({ project, previousProject, nextProject }) => {
  const { play } = useSoundFx();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const facts = getFacts(project);

  return (
    <article className="flex-1 overflow-x-clip">
      <CurveThingy hideHash tCurve={false} tMargin={false}>
        <Container className="w-full">
          <div className="grid grid-cols-1 lg:grid-cols-3 lg:items-start">
            {/* Pinned panel */}
            <header className="flex flex-col justify-between gap-14 px-6 pt-28 pb-12 sm:px-10 lg:sticky lg:top-0 lg:h-dvh lg:py-28 lg:pr-12">
              <div className="flex flex-col gap-8">
                <Link
                  href="/projects"
                  onClick={() => play("back")}
                  className="w-max"
                >
                  <Eyebrow label="All Projects" icon={ArrowLeft5} />
                </Link>

                <div className="flex flex-col gap-3">
                  <h1 className="font-serif text-2xl font-light tracking-tight md:text-3xl">
                    {project.name}
                  </h1>
                  <p className="text-muted-foreground max-w-md text-[15px] leading-relaxed font-light">
                    {stripMarkdown(project.description)}
                  </p>
                </div>

                {(project.url || project.repoUrl) && (
                  <div className="flex max-w-xs flex-col gap-3">
                    {project.url && (
                      <ExternalAction
                        href={project.url}
                        label="Visit live"
                        variant="default"
                        block
                      />
                    )}
                    {project.repoUrl && (
                      <ExternalAction
                        href={project.repoUrl}
                        label="Source code"
                        variant="outline"
                        block
                      />
                    )}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-8">
                <dl className="grid max-w-md grid-cols-2 gap-2">
                  {facts.map((fact) => (
                    <div
                      key={fact.label}
                      className="bg-muted/40 flex flex-col gap-1.5 rounded-xl px-4 py-3 [&:last-child:nth-child(odd)]:col-span-2"
                    >
                      <dt className="text-muted-foreground/70 text-[10px] font-medium tracking-[0.12em] uppercase">
                        {fact.label}
                      </dt>
                      <dd className="text-sm">{fact.value}</dd>
                    </div>
                  ))}
                </dl>

                {project.stack.length > 0 && (
                  <div className="flex max-w-md flex-col gap-5">
                    {project.stack.map((group) => (
                      <div key={group.group} className="flex flex-col gap-2">
                        <p className="text-muted-foreground/70 font-mono text-[11px]">
                          {group.group}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {group.items.map((item) => (
                            <Badge
                              key={item}
                              variant="secondary"
                              className="text-muted-foreground font-normal"
                            >
                              {item}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </header>

            {/* Scrolling case study */}
            <div className="flex min-w-0 flex-col gap-16 px-6 pb-20 sm:px-10 md:gap-20 lg:col-span-2 lg:py-28 lg:pl-12">
              <motion.div custom={0} {...REVEAL}>
                <Frame className="rounded-[20px]!">
                  <div className="overflow-hidden rounded-2xl border">
                    <CustomImage
                      src={project.mainImage.image}
                      alt={project.name}
                      className="aspect-video h-full w-full object-cover"
                      width={project.mainImage.width}
                      height={project.mainImage.height}
                      loading="eager"
                      preload
                      sizes="(min-width:1024px) 640px, 100vw"
                    />
                  </div>
                </Frame>
              </motion.div>

              {project.overview && (
                <Block title="overview">
                  <TextContent content={project.overview} />
                </Block>
              )}

              {project.highlights.length > 0 && (
                <Block title="highlights" count={project.highlights.length}>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {project.highlights.map((highlight, index) => (
                      <motion.div
                        key={highlight.title}
                        custom={index}
                        {...REVEAL}
                        className="bg-muted/40 hover:bg-muted/70 flex flex-col gap-4 rounded-2xl p-5 transition-colors duration-300 sm:[&:last-child:nth-child(odd)]:col-span-2"
                      >
                        <span className="bg-primary/10 text-primary flex size-8 items-center justify-center rounded-full font-mono text-[11px]">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <div className="flex flex-col gap-1.5">
                          <h3 className="font-serif text-lg font-light tracking-tight lowercase">
                            {highlight.title}
                          </h3>
                          <p className="text-muted-foreground text-sm leading-relaxed font-light">
                            {highlight.body}
                          </p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </Block>
              )}

              {project.story.length > 0 && (
                <Block title="the story">
                  <ol className="flex flex-col">
                    {project.story.map((step, index) => (
                      <motion.li
                        key={step.label}
                        custom={index}
                        {...REVEAL}
                        className="relative grid grid-cols-[auto_1fr] gap-x-5 py-8 first:pt-0 last:pb-0"
                      >
                        {index > 0 && <FadeLine className="top-0" />}

                        <span
                          aria-hidden="true"
                          className="text-muted-foreground/25 font-serif text-5xl leading-none font-light tabular-nums"
                        >
                          {String(index + 1).padStart(2, "0")}
                        </span>

                        <div className="flex flex-col gap-3">
                          <span className="border-border/70 text-muted-foreground w-max rounded-full border px-3 py-1 font-mono text-[11px]">
                            {step.label}
                          </span>
                          <h3 className="font-serif text-xl font-light tracking-tight">
                            {step.title}
                          </h3>
                          <p className="text-muted-foreground max-w-xl text-sm leading-relaxed font-light md:text-base">
                            {step.body}
                          </p>
                        </div>
                      </motion.li>
                    ))}
                  </ol>
                </Block>
              )}

              {project.gallery.length > 0 && (
                <Block title="gallery" count={project.gallery.length}>
                  <div className="flex flex-col gap-6">
                    {project.gallery.map((item, index) => (
                      <GalleryFigure
                        key={item.alt}
                        item={item}
                        index={index}
                        onOpen={setLightboxIndex}
                        sizes="(min-width:1024px) 640px, 100vw"
                      />
                    ))}
                  </div>
                </Block>
              )}
            </div>
          </div>
        </Container>

        <ProjectPagination
          previousProject={previousProject}
          nextProject={nextProject}
        />

        <ContactComp from={project.name} />
      </CurveThingy>

      <GalleryLightbox
        gallery={project.gallery}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
      />
    </article>
  );
};
