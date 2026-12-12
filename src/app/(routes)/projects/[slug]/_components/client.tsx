"use client";

import { cn } from "cn";
import { ArrowUpRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { Route } from "next";
import Link from "next/link";
import type React from "react";
import { Fragment, useState } from "react";
import { ArrowLeft5 } from "reicon-react";
import { useSoundFx } from "@/components/provider/sound-fx";
import { Frame } from "@/components/reusable/reui/frame";
import { ContactComp } from "@/components/shared/contact";
import { Container } from "@/components/shared/container";
import { CurveThingy } from "@/components/shared/curve-thingy";
import {
  DetailPagination,
  type DetailPaginationItem,
} from "@/components/shared/detail-pagination";
import { Eyebrow } from "@/components/shared/eyebrow";
import { FadeLine } from "@/components/shared/fade-line";
import { CustomImage } from "@/components/shared/image";
import { ImageLightbox } from "@/components/shared/lightbox";
import { TextContent } from "@/components/shared/text-content";
import { workItemVariants } from "@/constants/variants";
import { splitIntoColumns } from "@/lib/masonry";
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

const GALLERY_LAYOUTS = [
  { columns: 1, className: "flex flex-col gap-5 sm:hidden" },
  { columns: 2, className: "hidden items-start gap-5 sm:flex" },
] as const;

type GalleryItem = IProjectDetail["gallery"][number];

function stripMarkdown(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, "")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\*\*([^*]*)\*\*/g, "$1")
    .replace(/\*([^*]*)\*/g, "$1")
    .replace(/__([^_]*)__/g, "$1")
    .replace(/_([^_]*)_/g, "$1")
    .replace(/~~([^~]*)~~/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^>\s+/gm, "")
    .replace(/^[*\-+]\s+/gm, "")
    .replace(/^\d+\.\s+/gm, "")
    .replace(/^[-*_]{3,}\s*$/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}

function toProjectPaginationItem(
  neighbour: ProjectNeighbour,
): DetailPaginationItem {
  if (!neighbour?.slug || !neighbour?.name) return null;
  return {
    slug: neighbour.slug,
    label: neighbour.name,
  };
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

const ExternalLinkRow: React.FC<{
  href: string;
  label: string;
  last?: boolean;
}> = ({ href, label, last }) => {
  const { play } = useSoundFx();

  return (
    <Link
      href={href as Route}
      target="_blank"
      rel="noreferrer"
      onClick={() => play("forward")}
      className={cn(
        "group border-border/60 flex items-center justify-between gap-4 border-t py-3 text-sm transition-colors",
        last && "border-b",
      )}
    >
      <span className="text-foreground/85 group-hover:text-primary font-serif font-light tracking-tight transition-colors">
        {label}
      </span>
      <ArrowUpRight className="text-muted-foreground/60 group-hover:text-primary size-4 shrink-0 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </Link>
  );
};

const GalleryFigure: React.FC<{
  item: GalleryItem;
  index: number;
  onOpen: (index: number) => void;
  sizes: string;
  className?: string;
}> = ({ item, index, onOpen, sizes, className }) => {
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
        className="group block w-full text-left"
      >
        <Frame
          variant="inverse"
          className="rounded-[20px] transition-transform duration-500 ease-out group-hover:-translate-y-0.5"
        >
          <div className="border-border/50 bg-muted/20 relative overflow-hidden rounded-2xl border">
            <CustomImage
              src={item.image}
              alt={item.alt}
              width={item.width}
              height={item.height}
              sizes={sizes}
              className="h-auto w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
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

const GalleryMasonry: React.FC<{
  gallery: GalleryItem[];
  onOpen: (index: number) => void;
}> = ({ gallery, onOpen }) => {
  return (
    <div className="flex flex-col gap-5">
      {GALLERY_LAYOUTS.map(({ columns, className }) => {
        const columnsData = splitIntoColumns(gallery, columns);

        return (
          <div key={columns} className={className}>
            {columnsData.map((column) => (
              <div
                key={column.map(({ originalIndex }) => originalIndex).join("-")}
                className={cn("flex flex-col gap-4", columns > 1 && "flex-1")}
              >
                {column.map(({ item, originalIndex }) => (
                  <GalleryFigure
                    key={item.alt || originalIndex}
                    item={item}
                    index={originalIndex}
                    onOpen={onOpen}
                    sizes={
                      columns === 2
                        ? "(min-width:1024px) 320px, (min-width:640px) 50vw, 100vw"
                        : "(min-width:1024px) 640px, 100vw"
                    }
                  />
                ))}
              </div>
            ))}
          </div>
        );
      })}
    </div>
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

/* -------------------------------------------------------------------------- */
/*  Page                                                                       */
/* -------------------------------------------------------------------------- */

export const ProjectDetailsClient: React.FC<{
  project: IProjectDetail;
  previousProject: ProjectNeighbour;
  nextProject: ProjectNeighbour;
}> = ({ project, previousProject, nextProject }) => {
  const { play } = useSoundFx();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const facts = getFacts(project);
  const hasLive = Boolean(project.url);
  const hasRepo = Boolean(project.repoUrl);

  return (
    <article className="flex-1 overflow-x-clip">
      <CurveThingy hideHash tCurve={false} tMargin={false}>
        <Container
          size="default"
          className="grid w-full grid-cols-1 gap-10 lg:grid-cols-3 lg:items-start xl:gap-20"
        >
          {/* Pinned panel on lg+; 2-band editorial header below lg */}
          <header className="flex flex-col justify-between gap-8 pt-28 lg:sticky lg:top-0">
            <div className="flex flex-col gap-6">
              <Link
                href="/projects"
                onClick={() => play("back")}
                className="w-max"
              >
                <Eyebrow label="Go Back" icon={ArrowLeft5} />
              </Link>

              <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between sm:gap-8 lg:flex-col lg:gap-6">
                <div className="flex flex-col gap-3">
                  <h1 className="font-serif text-2xl font-light tracking-tight lowercase md:text-3xl">
                    {project.name}
                  </h1>
                  <p className="text-muted-foreground max-w-md text-base leading-relaxed font-light">
                    {stripMarkdown(project.description)}
                  </p>
                </div>

                {(hasLive || hasRepo) && (
                  <div className="flex w-full flex-col sm:w-56 sm:max-w-md sm:shrink-0 lg:w-full">
                    {project.url && (
                      <ExternalLinkRow
                        href={project.url}
                        label="Visit live deployment"
                        last={!hasRepo}
                      />
                    )}
                    {project.repoUrl && (
                      <ExternalLinkRow
                        href={project.repoUrl}
                        label="Inspect repository"
                        last
                      />
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="grid w-full grid-cols-1 gap-8 border-t pt-6 sm:grid-cols-2 sm:items-start lg:flex lg:flex-col lg:border-t-0 lg:pt-0">
              <dl className="grid w-full grid-cols-2 gap-2">
                {facts.map((fact) => (
                  <div
                    key={fact.label}
                    className="bg-muted/40 flex flex-col gap-1.5 rounded-xl px-4 py-3 [&:last-child:nth-child(odd)]:col-span-2"
                  >
                    <dt className="text-muted-foreground/70 text-[10px] font-medium tracking-[0.12em] uppercase">
                      {fact.label}
                    </dt>
                    <dd className="text-xs">{fact.value}</dd>
                  </div>
                ))}
              </dl>

              {project.stack.length > 0 && (
                <div className="flex w-full flex-col gap-6">
                  {project.stack.map((group) => (
                    <div key={group.group} className="flex flex-col gap-2.5">
                      <div className="flex items-center gap-2.5">
                        <span className="text-muted-foreground/70 font-mono text-[10px] font-medium tracking-[0.12em] uppercase">
                          {group.group}
                        </span>
                        <span className="bg-border/60 h-px flex-1" />
                      </div>
                      <p className="text-muted-foreground font-mono text-xs leading-relaxed">
                        {group.items.map((item, idx) => (
                          <Fragment key={item}>
                            <span className="text-foreground/85">{item}</span>
                            {idx < group.items.length - 1 && (
                              <span
                                aria-hidden="true"
                                className="text-muted-foreground/40 mx-1.5"
                              >
                                /
                              </span>
                            )}
                          </Fragment>
                        ))}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </header>

          {/* Scrolling case study */}
          <div className="flex min-w-0 flex-col gap-8 pt-12 md:gap-20 lg:col-span-2 lg:pt-28">
            {/* <motion.div custom={0} {...REVEAL}>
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
            </motion.div> */}

            {project.overview && (
              <div className="max-w-2xl">
                <Block title="overview">
                  <TextContent content={project.overview} />
                </Block>
              </div>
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
                        <p className="text-muted-foreground max-w-xl text-sm leading-relaxed font-light">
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
                <GalleryMasonry
                  gallery={project.gallery}
                  onOpen={setLightboxIndex}
                />
              </Block>
            )}
          </div>
        </Container>

        <DetailPagination
          basePath="/projects"
          ariaLabel="Project pagination"
          previous={toProjectPaginationItem(previousProject)}
          next={toProjectPaginationItem(nextProject)}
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
