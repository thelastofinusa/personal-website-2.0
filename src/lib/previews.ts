import "server-only";
import { siteConfig } from "@/config/site.config";
import type { PreviewImage, PreviewItem } from "@/types";
import type {
  ArticlesListQueryResult,
  ProjectsListQueryResult,
} from "~/sanity.types";
import { mapWithConcurrency, resolveOgImage } from "./og-metadata";

const OG_FALLBACK_SIZE = { width: 1200, height: 630 }; // typical og:image; real size unknown

function toImage(
  main?: {
    image?: string | null;
    width?: number | null;
    height?: number | null;
  } | null,
): PreviewImage | null {
  if (!main?.image || !main.width || !main.height) return null;
  return { src: main.image, width: main.width, height: main.height };
}

export async function buildProjectPreviews(
  projects: ProjectsListQueryResult,
): Promise<PreviewItem[]> {
  return mapWithConcurrency(projects, 4, async (project) => {
    const og = await resolveOgImage(project.url);
    const sanity = toImage(project.mainImage);
    return {
      id: project._id,
      title: project.name ?? "Preview",
      href: project.url || `${siteConfig.url}/projects`,
      image: og ? { src: og, ...OG_FALLBACK_SIZE } : sanity,
      fallback: sanity,
    };
  });
}

export function buildArticlePreviews(
  articles: ArticlesListQueryResult,
): PreviewItem[] {
  return articles.map((article) => ({
    id: article._id,
    title: article.title ?? "Preview",
    href: `${siteConfig.url}/articles/${article.slug}`,
    image: toImage(article.mainImage),
    fallback: null,
  }));
}
