import "server-only";
import { unstable_cache } from "next/cache";

const TIMEOUT_MS = 5_000;
const MAX_HEAD_BYTES = 256 * 1024; // never read more than this per site
const REVALIDATE_SECONDS = 60 * 60 * 24 * 7;

// Sanity project URLs are trusted CMS content, but still refuse obviously internal targets.
const PRIVATE_HOST =
  /^(localhost|.*\.local|.*\.internal|0\.0\.0\.0|127\..*|10\..*|192\.168\..*|169\.254\..*|172\.(1[6-9]|2\d|3[01])\..*|\[?::1\]?)$/i;

function toPublicUrl(raw: string): URL | null {
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    if (PRIVATE_HOST.test(url.hostname)) return null;
    return url;
  } catch {
    return null;
  }
}

/** Reads only up to </head> (or MAX_HEAD_BYTES), then cancels the stream. */
async function readHead(res: Response): Promise<string> {
  if (!res.body) return "";
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let html = "";
  let bytes = 0;
  try {
    while (bytes < MAX_HEAD_BYTES) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      html += decoder.decode(value, { stream: true });
      if (/<\/head>/i.test(html)) break;
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
  return html;
}

const decodeEntities = (v: string) =>
  v
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'");

const IMAGE_KEYS = [
  "og:image:secure_url",
  "og:image:url",
  "og:image",
  "twitter:image",
  "twitter:image:src",
];

/** Attribute-order independent <meta> parsing. Resolves relative URLs, forces https. */
function pickImage(html: string, baseUrl: string): string | null {
  const found = new Map<string, string>();
  for (const tag of html.matchAll(/<meta\b[^>]*>/gi)) {
    const attrs: Record<string, string> = {};
    for (const a of tag[0].matchAll(
      /([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g,
    )) {
      attrs[a[1].toLowerCase()] = a[2] ?? a[3] ?? "";
    }
    const key = (attrs.property ?? attrs.name ?? "").toLowerCase();
    if (IMAGE_KEYS.includes(key) && attrs.content && !found.has(key)) {
      found.set(key, decodeEntities(attrs.content));
    }
  }
  for (const key of IMAGE_KEYS) {
    const value = found.get(key);
    if (!value) continue;
    try {
      const url = new URL(value, baseUrl);
      if (url.protocol === "http:") url.protocol = "https:";
      if (url.protocol === "https:") return url.href;
    } catch {}
  }
  return null;
}

async function fetchOgImage(pageUrl: string): Promise<string | null> {
  const target = toPublicUrl(pageUrl);
  if (!target) return null;

  const res = await fetch(target, {
    headers: {
      "user-agent": "Mozilla/5.0 (compatible; PortfolioPreviewBot/1.0)",
      accept: "text/html,application/xhtml+xml",
    },
    redirect: "follow",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  // Throwing means "do not cache this result" (unstable_cache skips errors).
  if (!res.ok) throw new Error(`OG fetch failed: ${res.status}`);
  if (!(res.headers.get("content-type") ?? "").includes("text/html"))
    return null;

  return pickImage(await readHead(res), res.url);
}

// Own tag, deliberately NOT "sanity": a Sanity publish must not re-scrape every project site.
// The page URL is part of the cache key, so editing a project's url re-resolves automatically.
const getCachedOgImage = unstable_cache(fetchOgImage, ["project-og-image:v1"], {
  revalidate: REVALIDATE_SECONDS,
  tags: ["project-og"],
});

export async function resolveOgImage(pageUrl?: string | null) {
  if (!pageUrl) return null;
  try {
    return await getCachedOgImage(pageUrl);
  } catch {
    return null; // transient failure: render with the Sanity fallback; retried on next revalidation
  }
}

export async function mapWithConcurrency<T, R>(
  items: readonly T[],
  limit: number,
  fn: (item: T) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        results[i] = await fn(items[i]);
      }
    }),
  );
  return results;
}
