"use client";

import { cn } from "cn";
import { motion, useScroll } from "motion/react";
import Link from "next/link";
import type React from "react";
import { useRef } from "react";
import { ArrowLeft5, ArrowRight5 } from "reicon-react";
import { useSoundFx } from "@/components/provider/sound-fx";
import { MiddleTruncation } from "@/components/reusable/chanhdai/middle-truncation";
import { Frame } from "@/components/reusable/reui/frame";
import { Container } from "@/components/shared/container";
import { CurveThingy } from "@/components/shared/curve-thingy";
import { Eyebrow } from "@/components/shared/eyebrow";
import { CustomImage } from "@/components/shared/image";
import { PortableText } from "@/components/shared/portable-text";
import type { ArticleBySlugQueryResult } from "~/sanity.types";

type Neighbour = { slug: string | null; title: string | null };

/**
 * Layout: split screen, no QuickHero, wrapped in CurveThingy.
 * Left: a panel that stays pinned (back link, title, description, reading
 * progress). Right: the article scrolls (cover image, body). On small screens
 * the panel simply sits above the content.
 */
export const ArticleDetailsClient: React.FC<{
  article: ArticleBySlugQueryResult;
  previousArticle: Neighbour | null;
  nextArticle: Neighbour | null;
}> = ({ article, nextArticle, previousArticle }) => {
  const { play } = useSoundFx();

  // Reading progress: 0 when the article body starts, 1 when it ends.
  const bodyRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: bodyRef,
    offset: ["start start", "end end"],
  });

  return (
    <article className="flex-1 overflow-x-clip">
      <CurveThingy hideHash tCurve={false} tMargin={false}>
        <Container className="w-full">
          <div className="grid grid-cols-1 lg:grid-cols-3 lg:items-start">
            {/* Pinned panel */}
            <header className="flex flex-col justify-between gap-14 px-6 pt-28 pb-12 sm:px-10 lg:sticky lg:top-0 lg:h-dvh lg:py-28 lg:pr-12">
              <div className="flex flex-col gap-8">
                <Link
                  href="/articles"
                  onClick={() => play("back")}
                  className="w-max"
                >
                  <Eyebrow label="Abort Reading" icon={ArrowLeft5} />
                </Link>

                <div className="flex flex-col gap-3">
                  <h1 className="font-serif text-2xl font-light tracking-tight">
                    {article?.title as string}
                  </h1>
                  <p className="text-muted-foreground max-w-md text-[15px] leading-relaxed font-light">
                    {article?.description as string}
                  </p>
                </div>
              </div>

              {/* Only useful while the panel is pinned */}
              <div
                aria-hidden="true"
                className="hidden max-w-md flex-col gap-3 lg:flex"
              >
                <span className="text-muted-foreground/70 text-[10px] font-medium tracking-[0.12em] uppercase">
                  Progress
                </span>
                <div className="bg-border/70 h-px w-full">
                  <motion.div
                    style={{ scaleX: scrollYProgress }}
                    className="bg-primary h-full origin-left"
                  />
                </div>
              </div>
            </header>

            {/* Scrolling article */}
            <div
              ref={bodyRef}
              className="flex min-w-0 flex-col gap-12 px-6 pb-20 sm:px-10 md:gap-16 lg:col-span-2 lg:py-28 lg:pl-12"
            >
              {article?.mainImage && (
                <Frame className="rounded-[20px]!">
                  <div className="overflow-hidden rounded-2xl border">
                    <CustomImage
                      src={article.mainImage.image as string}
                      alt={article.title as string}
                      className="aspect-video h-full w-full object-cover"
                      width={article.mainImage.width as number}
                      height={article.mainImage.height as number}
                      loading="eager"
                      preload
                      sizes="(min-width:1024px) 640px, 100vw"
                    />
                  </div>
                </Frame>
              )}

              <div>
                <PortableText value={article?.body} />
              </div>
            </div>
          </div>
        </Container>

        <Container size="md">
          <nav
            aria-label="Article pagination"
            className="grid grid-cols-1 gap-6 border-t pt-6 md:grid-cols-2"
          >
            {previousArticle && (
              <Link
                href={`/articles/${previousArticle?.slug}`}
                onClick={() => play("back")}
                className="group hover:border-primary flex min-w-0 flex-col gap-2 rounded-md border p-6 transition-colors"
              >
                <Eyebrow label="Previous Article" icon={ArrowLeft5} />

                <MiddleTruncation className="group-hover:text-primary line-clamp-1 font-serif text-base font-medium transition-colors">
                  {previousArticle.title as string}
                </MiddleTruncation>
              </Link>
            )}

            {nextArticle && (
              <Link
                href={`/articles/${nextArticle?.slug}`}
                onClick={() => play("forward")}
                className={cn(
                  "group flex min-w-0 flex-col items-end gap-2 rounded-md border p-6 text-right transition-colors hover:border-primary",
                  !previousArticle && "md:col-start-2",
                )}
              >
                <Eyebrow label="Next Article" icon={ArrowRight5} reverse />

                <MiddleTruncation className="group-hover:text-primary line-clamp-1 font-serif text-base font-medium transition-colors">
                  {nextArticle.title as string}
                </MiddleTruncation>
              </Link>
            )}
          </nav>
        </Container>
      </CurveThingy>
    </article>
  );
};
