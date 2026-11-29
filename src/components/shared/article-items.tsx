/** biome-ignore-all lint/suspicious/noArrayIndexKey: ignore */
"use client";

import { AnimatePresence, motion } from "motion/react";
import type { Route } from "next";
import Link from "next/link";
import React from "react";
import type { IconType } from "react-icons";
import { Clock, SquareTopDown, Thumbtack, WandSparkle } from "reicon-react";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/reusable/shadcn/empty";
import { workItemVariants } from "@/constants/variants";
import { useMediaQuery } from "@/hooks/use-media-query";
import { cn, formatDate } from "@/lib/utils";
import type { ArticlesListQueryResult } from "~/sanity.types";
import { useImagePreview } from "../provider/preview";
import { useSoundFx } from "../provider/sound-fx";
import { Frame } from "../reusable/reui/frame";
import { Badge } from "../reusable/shadcn/badge";
import { Button } from "../reusable/shadcn/button";
import { StackedPagesIllustration } from "./illustration";

function ArticleSocialLinks({
  links,
}: {
  links: {
    _id: string;
    label: string | null;
    icon: IconType;
    url: string | null;
  }[];
}) {
  const { play } = useSoundFx();
  const isMobile = useMediaQuery("(max-width: 767px)");

  return (
    <div className="wrapper flex w-max flex-wrap items-center gap-1.25">
      {links.map(({ label, url, _id, icon: Icon }) => {
        const iconOnly = isMobile && links.length > 3;

        return (
          <Link key={_id} target="_blank" href={url as Route}>
            <Button
              variant="outline"
              size={iconOnly ? "icon" : "sm"}
              className="bg-background!"
              onClick={() => play("select")}
            >
              <Icon />
              {!iconOnly && <span>{label}</span>}
              <span className="sr-only">{label}</span>
            </Button>
          </Link>
        );
      })}
    </div>
  );
}

function ArticleList({ articles }: { articles: ArticlesListQueryResult }) {
  if (articles.length === 0) {
    return <ArticleEmptyState />;
  }

  return (
    <React.Fragment>
      {/* Desktop */}
      <Frame className="hidden rounded-3xl! md:block">
        <div className="flex flex-col gap-1 overflow-hidden rounded-[20px]!">
          <ArticleItems articles={articles} className="p-6 md:p-8 lg:p-12" />
        </div>
      </Frame>

      {/* Mobile */}
      <div className="block md:hidden">
        <div className="flex flex-col divide-y">
          <ArticleItems articles={articles} className="py-6" />
        </div>
      </div>
    </React.Fragment>
  );
}

function ArticleItems({
  articles,
  className,
}: {
  articles: ArticlesListQueryResult;
  className: string;
}) {
  const { handleMouseEnter, handleMouseLeave } = useImagePreview();

  return (
    <AnimatePresence mode="popLayout">
      {articles.map((article, index) => (
        <motion.div
          key={article.slug}
          custom={index}
          variants={workItemVariants}
          initial="hidden"
          whileInView="visible"
          exit="exit"
          layout
          viewport={{ once: true, margin: "-50px" }}
          onMouseEnter={(e) => handleMouseEnter(article._id, e)}
          onMouseLeave={handleMouseLeave}
        >
          <ArticleItem article={article} className={className} />
        </motion.div>
      ))}
    </AnimatePresence>
  );
}

function ArticleItem({
  article,
  className,
}: {
  article: ArticlesListQueryResult[0];
  className: string;
}) {
  const { play } = useSoundFx();

  return (
    <Link
      href={`/articles/${article.slug}`}
      onClick={() => play("forward")}
      className={cn(
        "group relative flex flex-col gap-4 bg-card transition-all duration-300 md:rounded-[20px] md:border md:p-6 md:hover:bg-background",
        "md:grid md:grid-cols-12 md:items-start",
        className,
      )}
    >
      {/* Left Column (Desktop): Meta & Status */}
      <div className="flex items-center gap-3 md:col-span-4 md:flex-col md:items-start md:gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {article.isAiGenerated && (
            <Badge
              variant="secondary"
              className="bg-muted/80 text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary pl-1.5"
            >
              <WandSparkle className="size-3.5!" />
              <span>AI Assisted</span>
            </Badge>
          )}
          {article.pinned && (
            <Badge
              variant="secondary"
              className="bg-muted/80 text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary pl-1.5"
            >
              <Thumbtack className="size-3.5!" />
              <span>Featured</span>
            </Badge>
          )}
        </div>

        <Badge
          variant="ghost"
          className="text-muted-foreground px-0 hover:bg-transparent"
        >
          <Clock className="size-3.5!" />
          <span className="font-light tracking-wider">
            {formatDate(article.publishedAt as string)}
          </span>
        </Badge>
      </div>

      {/* Right Column (Desktop): Main Content */}
      <div className="flex flex-col gap-1 md:col-span-8">
        <div className="flex items-center gap-4">
          <h2 className="text-foreground group-hover:text-primary line-clamp-1 flex-1 font-sans text-base font-medium tracking-tight transition-colors duration-300 md:text-lg">
            {article.title}
          </h2>

          <SquareTopDown className="group-hover:text-primary size-4 shrink-0 transition-colors duration-300" />
        </div>

        <p className="text-muted-foreground/80 line-clamp-2 pr-8 text-sm leading-relaxed font-light">
          {article.description}
        </p>
      </div>
    </Link>
  );
}

function ArticleEmptyState() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia>
          <StackedPagesIllustration />
        </EmptyMedia>

        <EmptyTitle>The notebook is quiet</EmptyTitle>

        <EmptyDescription>
          There aren't any articles here yet. Give me a little time to put some
          thoughts on the page.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

export { ArticleItem, ArticleItems, ArticleList, ArticleSocialLinks };
