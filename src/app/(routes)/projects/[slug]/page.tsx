import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { siteConfig } from "@/config/site.config";
import { getOgImage } from "@/lib/og";
import { ProjectDetailsClient } from "./_components/client";
// TODO: replace the mock fetchers with the Sanity queries, e.g.
// import { fetchAllProjectSlugs, fetchProjectBySlug } from "@/sanity/queries/project.query";
import {
  fetchMockProjectBySlug,
  fetchMockProjectSlugs,
} from "./_components/mock-data";

export async function generateStaticParams() {
  const slugs = await fetchMockProjectSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata(
  props: PageProps<"/projects/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;

  if (!slug) notFound();

  const { project } = await fetchMockProjectBySlug(slug);

  if (!project) notFound();

  const ogImage = getOgImage({
    title: project.name,
    description: project.tagline,
    category: "Project",
  });

  return {
    title: project.name,
    description: project.tagline,

    openGraph: {
      type: "article",
      title: `${project.name} • ${siteConfig.author.nickname}`,
      description: project.tagline,
      url: `/projects/${slug}`,
      siteName: siteConfig.title,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${project.name} • ${siteConfig.author.nickname}`,
        },
      ],
    },

    twitter: {
      card: "summary_large_image",
      title: `${project.name} • ${siteConfig.author.nickname}`,
      description: project.tagline,
      images: [ogImage],
    },
  };
}

export default async function ProjectDetails(
  props: PageProps<"/projects/[slug]">,
) {
  const { slug } = await props.params;
  if (!slug) notFound();

  const slugData = await fetchMockProjectBySlug(slug);
  if (!slugData.project) notFound();

  return <ProjectDetailsClient {...slugData} project={slugData.project} />;
}
