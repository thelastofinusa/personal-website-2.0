import type { Metadata } from "next";
import { siteConfig } from "@/config/site.config";
import { navLinksData } from "@/constants/navigation";
import { fetchGitHubContributions } from "@/lib/github-contributions";
import { getOgImage } from "@/lib/og";
import { buildArticlePreviews } from "@/lib/previews";
import { fetchPinnedArticles } from "@/sanity/queries/article.query";
import { fetchDailyApp } from "@/sanity/queries/dailyApp.query";
import { fetchSnapshots } from "@/sanity/queries/snapshot.query";
import { fetchLatestTestimonials } from "@/sanity/queries/testimonial.query";
import { fetchLatestTimelines } from "@/sanity/queries/timeline.query";
import { AboutPageClient } from "./_components/client";

const nav = navLinksData("/about");

export const metadata: Metadata = {
  title: nav?.eyebrow,
  description: nav?.description,
  openGraph: {
    title: `${nav?.eyebrow} • ${siteConfig.author.nickname}`,
    description: nav?.description,
    url: nav?.href,
    siteName: siteConfig.title,
    images: [
      {
        url: getOgImage({
          title: `${nav?.eyebrow} • ${siteConfig.author.nickname}`,
          description: nav?.description,
          category: "About",
        }),
        width: 1200,
        height: 630,
        alt: `${nav?.eyebrow} • ${siteConfig.author.nickname}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${nav?.eyebrow} • ${siteConfig.author.nickname}`,
    description: nav?.description,
    images: [
      getOgImage({
        title: nav?.eyebrow ?? "About",
        description: nav?.description,
        category: "About",
      }),
    ],
  },
};

export default async function About() {
  const timeline = await fetchLatestTimelines();
  const articles = await fetchPinnedArticles();
  const dailyApps = await fetchDailyApp();
  const snapshots = await fetchSnapshots();
  const testimonials = await fetchLatestTestimonials();
  const contributions = await fetchGitHubContributions(
    siteConfig.author.username,
  );
  const previews = buildArticlePreviews(articles);

  return (
    <AboutPageClient
      timeline={timeline}
      snapshots={snapshots}
      articles={articles}
      contributions={contributions}
      dailyApps={dailyApps}
      testimonials={testimonials}
      previews={previews}
    />
  );
}
