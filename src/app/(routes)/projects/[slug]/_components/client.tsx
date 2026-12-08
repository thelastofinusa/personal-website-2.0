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
import { QuickHero } from "@/components/shared/quick-hero";
import { TextContent } from "@/components/shared/text-content";
import { workItemVariants } from "@/constants/variants";
import { formatDate } from "@/lib/utils";
import type { IProjectDetail, ProjectNeighbour } from "./mock-data";

const REVEAL = {
  variants: workItemVariants,
  initial: "hidden" as const,
  whileInView: "visible" as const,
  viewport: { once: true, margin: "-50px" },
};

/* -------------------------------------------------------------------------- */
/*  Small building blocks                                                      */
/* -------------------------------------------------------------------------- */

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

/** A titled block in the main column. */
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
}> = ({ href, label, variant }) => (
  <Link
    href={href as Route}
    target="_blank"
    rel="noreferrer"
    className={cn(
      buttonVariants({
        variant,
        size: "lg",
        className: "w-full justify-between pl-5!",
      }),
    )}
  >
    <span>{label}</span>
    <ArrowUpRight />
  </Link>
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

  const facts: { label: string; value: React.ReactNode }[] = [
    {
      label: "Status",
      value: (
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
      ),
    },
    { label: "Date", value: formatDate(project.date) },
    { label: "Role", value: project.role },
    { label: "Duration", value: project.duration },
    { label: "Type", value: project.category },
  ];

  return (
    <article className="flex-1 overflow-x-clip">
      <QuickHero
        eyebrow={{
          label: "All Projects",
          href: "/projects",
          icon: ArrowLeft5,
        }}
        title={project.name}
        description={project.tagline}
        component={{
          content: (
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
                  sizes="(min-width:1024px) 960px, 100vw"
                />
              </div>
            </Frame>
          ),
          maxWidth: "md",
        }}
      />

      <CurveThingy tCurve hash="details">
        <Container size="md">
          <div
            id="details"
            className="grid grid-cols-1 gap-14 pt-20 sm:pt-30 md:pt-36 lg:grid-cols-12 lg:gap-16"
          >
            {/* Sidebar: stays in view while the story scrolls */}
            <aside className="lg:sticky lg:top-24 lg:col-span-4 lg:self-start">
              <div className="flex flex-col gap-8">
                {(project.url || project.repoUrl) && (
                  <div className="flex flex-col gap-3">
                    {project.url && (
                      <ExternalAction
                        href={project.url}
                        label="Visit live"
                        variant="default"
                      />
                    )}
                    {project.repoUrl && (
                      <ExternalAction
                        href={project.repoUrl}
                        label="Source code"
                        variant="outline"
                      />
                    )}
                  </div>
                )}

                <dl className="flex flex-col">
                  {facts.map((fact, index) => (
                    <div
                      key={fact.label}
                      className="relative flex items-baseline justify-between gap-6 py-4"
                    >
                      <FadeLine className="top-0" />
                      {index === facts.length - 1 && (
                        <FadeLine className="bottom-0" />
                      )}
                      <dt className="text-muted-foreground/70 font-mono text-[11px]">
                        {fact.label}
                      </dt>
                      <dd className="text-right font-mono text-[11px]">
                        {fact.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className="flex flex-col gap-5">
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
              </div>
            </aside>

            {/* Main column */}
            <div className="flex min-w-0 flex-col gap-16 md:gap-20 lg:col-span-8">
              <Block title="overview">
                <TextContent content={project.overview} />
              </Block>

              <Block title="highlights" count={project.highlights.length}>
                <div className="flex flex-col gap-4">
                  {project.highlights.map((highlight, index) => (
                    <motion.div
                      key={highlight.title}
                      custom={index}
                      {...REVEAL}
                      className="border-border/60 bg-background/40 hover:border-border grid grid-cols-1 gap-3 rounded-3xl border p-6 transition-colors duration-300 md:grid-cols-12 md:gap-6 md:p-7"
                    >
                      <h3 className="font-normal tracking-tight md:col-span-5">
                        {highlight.title}
                      </h3>
                      <p className="text-muted-foreground text-sm leading-relaxed font-light md:col-span-7">
                        {highlight.body}
                      </p>
                    </motion.div>
                  ))}
                </div>
              </Block>

              <Block title="the story">
                <ol className="flex flex-col">
                  {project.story.map((step, index) => (
                    <motion.li
                      key={step.label}
                      custom={index}
                      {...REVEAL}
                      className="border-border/70 relative flex flex-col gap-2 border-l pb-10 pl-6 last:pb-0"
                    >
                      <span
                        aria-hidden="true"
                        className="bg-primary absolute top-1.5 left-[-4.5px] size-2 rounded-full"
                      />
                      <p className="text-muted-foreground font-mono text-xs">
                        {step.label}
                      </p>
                      <h3 className="font-serif text-xl font-light tracking-tight">
                        {step.title}
                      </h3>
                      <p className="text-muted-foreground max-w-xl text-sm leading-relaxed font-light md:text-base">
                        {step.body}
                      </p>
                    </motion.li>
                  ))}
                </ol>
              </Block>

              <Block title="gallery" count={project.gallery.length}>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  {project.gallery.map((item, index) => (
                    <motion.figure
                      key={item.alt}
                      custom={index}
                      {...REVEAL}
                      className={cn(
                        "flex flex-col gap-3",
                        index === 0 && "md:col-span-2",
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          play("forward");
                          setLightboxIndex(index);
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
                              sizes="(min-width:1024px) 640px, 100vw"
                              className="aspect-16/10 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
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
                  ))}
                </div>
              </Block>
            </div>
          </div>
        </Container>

        {/* Previous / next project */}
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

        <ContactComp from={project.name} />
      </CurveThingy>

      <AnimatePresence>
        {lightboxIndex !== null && (
          <ImageLightbox
            images={project.gallery.map((item) => ({
              url: item.image,
              alt: item.alt,
            }))}
            initialIndex={lightboxIndex}
            onClose={() => setLightboxIndex(null)}
          />
        )}
      </AnimatePresence>
    </article>
  );
};
