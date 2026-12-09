"use client";

import { cn } from "cn";
import type { Route } from "next";
import Link from "next/link";
import type React from "react";
import { ArrowLeft5, ArrowRight5 } from "reicon-react";
import { useSoundFx } from "@/components/provider/sound-fx";
import { MiddleTruncation } from "@/components/reusable/chanhdai/middle-truncation";
import { Container } from "@/components/shared/container";
import { FadeLine } from "@/components/shared/fade-line";

export type DetailPaginationItem = {
  slug: string | null;
  label: string | null;
} | null;

type DetailPaginationProps = {
  previous?: DetailPaginationItem;
  next?: DetailPaginationItem;
  basePath: "/articles" | "/projects" | (string & {});
  ariaLabel?: string;
  className?: string;
};

export const DetailPagination: React.FC<DetailPaginationProps> = ({
  previous,
  next,
  basePath,
  ariaLabel = "Item pagination",
  className,
}) => {
  const { play } = useSoundFx();

  const hasPrevious = Boolean(previous?.slug && previous?.label);
  const hasNext = Boolean(next?.slug && next?.label);

  if (!hasPrevious && !hasNext) return null;

  const normalizedBase = basePath.replace(/\/+$/, "");

  return (
    <Container size="md" className={cn("pt-14 pb-24", className)}>
      <nav aria-label={ariaLabel} className="relative flex flex-col gap-6">
        <div className="relative flex items-center justify-center">
          <FadeLine className="inset-x-0 top-1/2" />
          <span className="bg-background text-muted-foreground/60 relative z-10 px-4 font-serif text-xs tracking-wide italic">
            Finis — further reading
          </span>
        </div>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-12">
          {hasPrevious && previous ? (
            <Link
              href={`${normalizedBase}/${previous.slug}` as Route}
              onClick={() => play("back")}
              className="group flex min-w-0 flex-col gap-1.5"
            >
              <span className="text-muted-foreground/60 group-hover:text-foreground flex items-center gap-1.5 font-serif text-xs italic transition-colors">
                <ArrowLeft5 className="size-3 shrink-0 transition-transform duration-300 group-hover:-translate-x-1" />
                <span>Earlier entry</span>
              </span>
              <MiddleTruncation className="group-hover:text-primary font-serif text-lg font-light tracking-tight transition-colors">
                {previous.label as string}
              </MiddleTruncation>
            </Link>
          ) : (
            <div className="hidden sm:block" />
          )}

          {hasNext && next ? (
            <Link
              href={`${normalizedBase}/${next.slug}` as Route}
              onClick={() => play("forward")}
              className="group flex min-w-0 flex-col gap-1.5 sm:items-end sm:text-right"
            >
              <span className="text-muted-foreground/60 group-hover:text-foreground flex items-center gap-1.5 font-serif text-xs italic transition-colors">
                <span>Following entry</span>
                <ArrowRight5 className="size-3 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
              </span>
              <MiddleTruncation className="group-hover:text-primary font-serif text-lg font-light tracking-tight transition-colors">
                {next.label as string}
              </MiddleTruncation>
            </Link>
          ) : (
            <div className="hidden sm:block" />
          )}
        </div>
      </nav>
    </Container>
  );
};
