"use client";

import { cn } from "cn";
import Link from "next/link";
import type React from "react";
import { ArrowLeft5, ArrowRight5 } from "reicon-react";
import { useSoundFx } from "@/components/provider/sound-fx";
import { MiddleTruncation } from "@/components/reusable/chanhdai/middle-truncation";
import { Frame } from "@/components/reusable/reui/frame";
import { Container } from "@/components/shared/container";
import { CurveThingy } from "@/components/shared/curve-thingy";
import { Eyebrow } from "@/components/shared/eyebrow";
import { CustomImage } from "@/components/shared/image";
import { PortableText } from "@/components/shared/portable-text";
import { QuickHero } from "@/components/shared/quick-hero";
import type { ArticleBySlugQueryResult } from "~/sanity.types";

type Neighbour = { slug: string | null; title: string | null };

export const ArticleDetailsClient: React.FC<{
  article: ArticleBySlugQueryResult;
  previousArticle: Neighbour | null;
  nextArticle: Neighbour | null;
}> = ({ article, nextArticle, previousArticle }) => {
  const { play } = useSoundFx();

  return (
    <article className="flex-1 overflow-x-clip">
      <QuickHero
        eyebrow={{
          label: "Abort Reading",
          href: "/articles",
          icon: ArrowLeft5,
        }}
        title={article?.title as string}
        description={article?.description as string}
        component={
          article?.mainImage
            ? {
                content: (
                  <Frame className="rounded-[20px]!">
                    <div className="overflow-hidden rounded-2xl border">
                      <CustomImage
                        src={article?.mainImage.image as string}
                        alt={article?.title as string}
                        className="aspect-video h-full w-full object-cover"
                        width={article?.mainImage.width as number}
                        height={article?.mainImage.height as number}
                        loading="eager"
                        preload
                        sizes="(min-width:1024px) 960px, 100vw"
                      />
                    </div>
                  </Frame>
                ),
                maxWidth: "md",
              }
            : undefined
        }
      />

      <CurveThingy tCurve>
        <Container size="sm">
          <article className="pt-20 sm:pt-30 md:pt-36">
            <PortableText value={article?.body} />
          </article>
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
