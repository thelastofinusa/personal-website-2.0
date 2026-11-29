import { defineQuery } from "next-sanity";
import type {
  ArticleBySlugQueryResult,
  ArticlesListQueryResult,
} from "~/sanity.types";
import { sanityQuery } from "../lib/fetch";

// ─────────────────────────────────────────
// List projections (no body — lean)
// ─────────────────────────────────────────

const articleListItem = `
  _id,
  title,
  "slug": slug.current,
  description,
  publishedAt,
  pinned,
  isAiGenerated,

  "mainImage": {
    "image": mainImage.asset->url,
    "width": mainImage.asset->metadata.dimensions.width,
    "height": mainImage.asset->metadata.dimensions.height
  },
`;

const articlesListQuery = defineQuery(`
  *[_type == "article"]
    | order(pinned desc, publishedAt desc, _createdAt desc) {
      ${articleListItem}
    }
`);

const pinnedArticlesQuery = defineQuery(`
  *[_type == "article" && pinned == true]
    | order(publishedAt desc, _createdAt desc)[0...3] {
      ${articleListItem}
    }
`);

// ─────────────────────────────────────────
// Detail projection (includes body)
// ─────────────────────────────────────────

const articleDetail = `
  ${articleListItem}

  body[] {
    ...,

    _type == "image" => {
      ...,
      "asset": asset-> {
        "_id": _id,
        "url": url,
        "width": metadata.dimensions.width,
        "height": metadata.dimensions.height
      }
    }
  },
`;

const articleBySlugQuery = defineQuery(`
  *[_type == "article" && slug.current == $slug][0] {
    ${articleDetail}
  }
`);

// Lean neighbours: just slug + title, same ordering as the list.
const articleNeighboursQuery = defineQuery(`
  *[_type == "article"] | order(pinned desc, publishedAt desc, _createdAt desc) {
    "slug": slug.current,
    title,
  }
`);

const articleSlugsQuery = defineQuery(`
  *[_type == "article" && defined(slug.current)].slug.current
`);

export async function fetchAllArticles(): Promise<ArticlesListQueryResult> {
  return sanityQuery<ArticlesListQueryResult>({ query: articlesListQuery });
}

export async function fetchPinnedArticles(): Promise<ArticlesListQueryResult> {
  return sanityQuery<ArticlesListQueryResult>({ query: pinnedArticlesQuery });
}

export async function fetchAllArticleSlugs(): Promise<string[]> {
  return sanityQuery<string[]>({ query: articleSlugsQuery });
}

export type Neighbour = { slug: string | null; title: string | null };

export async function fetchArticleBySlug(slug: string): Promise<{
  article: ArticleBySlugQueryResult | null;
  previousArticle: Neighbour | null;
  nextArticle: Neighbour | null;
}> {
  const [singleArticle, neighbours] = await Promise.all([
    sanityQuery<ArticleBySlugQueryResult | null>({
      query: articleBySlugQuery,
      params: { slug },
    }),
    sanityQuery<Neighbour[]>({ query: articleNeighboursQuery }),
  ]);

  const index = neighbours.findIndex((n) => n.slug === slug);

  return {
    article: singleArticle,
    previousArticle: neighbours[index - 1] ?? null,
    nextArticle: neighbours[index + 1] ?? null,
  };
}
