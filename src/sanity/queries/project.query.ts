import { defineQuery } from "next-sanity";
import type { ProjectsListQueryResult } from "~/sanity.types";
import { sanityQuery } from "../lib/fetch";

// Core project fields (lean, no extraDetails). Used by both the list query and
// the detail query so the two projections never project `extraDetails` twice.
const projectCore = `
_id,
name,
url,
embeddable,
importance,

"mainImage": {
  "image": mainImage.asset->url,
  "width": mainImage.asset->metadata.dimensions.width,
  "height": mainImage.asset->metadata.dimensions.height
},

date,
description,
tags,

"filters": filters[]->value.current
`;

const projectsListQuery = defineQuery(`
*[_type == "project"] | order(date desc) {
  ${projectCore},

  // Only the slug and show flag are needed on the list so project cards can
  // route to /projects/<slug> when visible, otherwise fall back to the URL.
  extraDetails {
    slug,
    show
  }
}`);

const featuredProjectsQuery = defineQuery(`
  *[_type == "project" && featured == true]
  | order(_createdAt desc)[0...4] {
    ${projectCore},

    extraDetails {
      slug,
      show
    }
  }
`);

// Extra details live on an embedded object on the project itself, so they are
// per-project and never leak to other projects.
const projectExtraDetails = `
  extraDetails {
    slug,
    show,
    repoUrl,
    status,
    role,
    duration,
    category,
    overview,
    highlights[] {
      title,
      body
    },
    story[] {
      label,
      title,
      body
    },
    gallery[] {
      "image": asset->url,
      "width": asset->metadata.dimensions.width,
      "height": asset->metadata.dimensions.height,
      alt,
      caption
    },
    stack[] {
      group,
      items
    }
  }
`;

const projectDetail = `
  ${projectCore},
  ${projectExtraDetails}
`;

const projectBySlugQuery = defineQuery(`
*[_type == "project" && extraDetails.slug.current == $slug][0] {
  ${projectDetail}
}`);

// Lean neighbours: slug + name, same ordering as the project list.
const projectNeighboursQuery = defineQuery(`
*[_type == "project" && defined(extraDetails.slug.current)]
  | order(date desc, _createdAt desc) {
    "slug": extraDetails.slug.current,
    name,
  }
`);

const projectSlugsQuery = defineQuery(`
*[_type == "project" && defined(extraDetails.slug.current) && extraDetails.show == true].extraDetails.slug.current
`);

export type ProjectImage = {
  image: string;
  width: number;
  height: number;
  alt: string;
  caption?: string;
};

export type IExtraDetails = {
  slug: { current: string } | null;
  show: boolean;
  repoUrl: string | null;
  status: "Live" | "In progress" | "Open source" | "Archived";
  role: string;
  duration: string;
  category: string;
  overview: string;
  highlights: { title: string; body: string }[];
  story: { label: string; title: string; body: string }[];
  gallery: ProjectImage[];
  stack: { group: string; items: string[] }[];
};

const emptyExtraDetails: IExtraDetails = {
  slug: null,
  show: true,
  repoUrl: null,
  status: "Live",
  role: "",
  duration: "",
  category: "",
  overview: "",
  highlights: [],
  story: [],
  gallery: [],
  stack: [],
};

// Flatten the optional embedded extraDetails onto the project so the detail
// client (which reads status/overview/etc. directly on `project`) keeps
// working for projects that have no extra details set.
function withExtraDetails(
  raw: {
    extraDetails: IExtraDetails | null;
  } & Record<string, unknown>,
): IProjectDetail {
  const { extraDetails, ...rest } = raw;
  const ed = extraDetails ?? emptyExtraDetails;
  return {
    ...rest,
    slug: ed.slug ?? emptyExtraDetails.slug,
    show: ed.show ?? emptyExtraDetails.show,
    repoUrl: ed.repoUrl ?? emptyExtraDetails.repoUrl,
    status: ed.status ?? emptyExtraDetails.status,
    role: ed.role ?? emptyExtraDetails.role,
    duration: ed.duration ?? emptyExtraDetails.duration,
    category: ed.category ?? emptyExtraDetails.category,
    overview: ed.overview ?? emptyExtraDetails.overview,
    highlights: ed.highlights ?? emptyExtraDetails.highlights,
    story: ed.story ?? emptyExtraDetails.story,
    gallery: ed.gallery ?? emptyExtraDetails.gallery,
    stack: ed.stack ?? emptyExtraDetails.stack,
  } as IProjectDetail;
}

export type IProjectDetail = {
  _id: string;
  name: string;
  description: string;
  url: string | null;
  date: string;
  tags: string[];
  mainImage: { image: string; width: number; height: number };
} & IExtraDetails;

export type ProjectNeighbour = { slug: string | null; name: string } | null;

export async function fetchAllProjects(): Promise<ProjectsListQueryResult> {
  return sanityQuery<ProjectsListQueryResult>({ query: projectsListQuery });
}

export async function fetchFeaturedProjects(): Promise<ProjectsListQueryResult> {
  return sanityQuery<ProjectsListQueryResult>({ query: featuredProjectsQuery });
}

export async function fetchAllProjectSlugs(): Promise<string[]> {
  return sanityQuery<string[]>({ query: projectSlugsQuery });
}

export async function fetchProjectBySlug(slug: string): Promise<{
  project: IProjectDetail | null;
  previousProject: ProjectNeighbour;
  nextProject: ProjectNeighbour;
}> {
  const [singleProject, neighbours] = await Promise.all([
    sanityQuery<
      ({ extraDetails: IExtraDetails | null } & Record<string, unknown>) | null
    >({
      query: projectBySlugQuery,
      params: { slug },
    }),
    sanityQuery<{ slug: string | null; name: string }[]>({
      query: projectNeighboursQuery,
    }),
  ]);

  const index = neighbours.findIndex((n) => n.slug === slug);

  return {
    project: singleProject ? withExtraDetails(singleProject) : null,
    previousProject: neighbours[index - 1] ?? null,
    nextProject: neighbours[index + 1] ?? null,
  };
}

const query = {
  all: projectsListQuery,
  featured: featuredProjectsQuery,
};

export { query };
