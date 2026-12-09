import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { siteConfig } from "@/config/site.config";
import { getOgImage } from "@/lib/og";
import {
  fetchAllProjectSlugs,
  fetchProjectBySlug,
} from "@/sanity/queries/project.query";
import { ProjectDetailsClient } from "./_components/client";

export async function generateStaticParams() {
  const slugs = await fetchAllProjectSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata(
  props: PageProps<"/projects/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;

  if (!slug) notFound();

  const { project } = await fetchProjectBySlug(slug);

  if (!project) notFound();

  // Hidden projects redirect to their external URL instead of rendering a
  // detail page.
  if (!project.show && project.url) {
    redirect(project.url as unknown as never);
  }

  const ogImage = getOgImage({
    title: project.name,
    description: project.description,
    category: "Project",
  });

  return {
    title: project.name,
    description: project.description,

    openGraph: {
      type: "article",
      title: `${project.name} • ${siteConfig.author.nickname}`,
      description: project.description,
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
      description: project.description,
      images: [ogImage],
    },
  };
}

export default async function ProjectDetails(
  props: PageProps<"/projects/[slug]">,
) {
  const { slug } = await props.params;
  if (!slug) notFound();

  const slugData = await fetchProjectBySlug(slug);
  if (!slugData.project) notFound();

  // Hidden projects redirect to their external URL instead of rendering a
  // detail page.
  if (!slugData.project.show && slugData.project.url) {
    redirect(slugData.project.url as unknown as never);
  }

  return <ProjectDetailsClient {...slugData} project={slugData.project} />;
}
