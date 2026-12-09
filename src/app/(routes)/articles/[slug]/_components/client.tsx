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
import { DetailPagination } from "@/components/shared/detail-pagination";
import { Eyebrow } from "@/components/shared/eyebrow";
import { FadeLine } from "@/components/shared/fade-line";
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
        <Container
          size="default"
          className="grid w-full grid-cols-1 gap-10 lg:grid-cols-3 lg:items-start xl:gap-20"
        >
          {/* Pinned panel */}
          <header className="flex flex-col justify-between gap-8 pt-28 lg:sticky lg:top-0 lg:h-[calc(100vh-112px)]">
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
            className="flex min-w-0 flex-col gap-16 pt-12 md:gap-20 lg:col-span-2 lg:pt-28"
          >
            <div>
              <PortableText value={article?.body} />
            </div>
          </div>
        </Container>

        <DetailPagination
          basePath="/articles"
          ariaLabel="Article pagination"
          previous={
            previousArticle
              ? { slug: previousArticle.slug, label: previousArticle.title }
              : null
          }
          next={
            nextArticle
              ? { slug: nextArticle.slug, label: nextArticle.title }
              : null
          }
        />
      </CurveThingy>
    </article>
  );
};
