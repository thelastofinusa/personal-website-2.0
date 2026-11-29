import type React from "react";
import type { IconComponent } from "reicon-react";
import type { PortableTextBlock } from "sanity";
import type { ProjectsListQueryResult } from "~/sanity.types";
import type { ContainerVariantsType } from "../components/shared/container";
import type { ProjectSort } from "../lib/project-sort";

export type TProjectView = "grid" | "list";
export type TProjectImportanceFilter = "all" | "important" | "less-important";

export interface IProject {
  href: string;
  name: string;
  date: string;
  asset: {
    image: string; //"image": image.asset->url,
    width: number; //"width": image.asset->metadata.dimensions.width,
    height: number; //"height": image.asset->metadata.dimensions.height,
  };
  description: string;
  badges: string[];
  tabs: IProjectFilters["value"][];
}

export interface IArticle {
  slug: string;
  title: string;
  description: string;
  date: string;
  pinned?: boolean;
  banner: string;
  body: PortableTextBlock[];
}

export interface IProjectFilters {
  value: "featured" | "open-source" | "personal";
  direct: string;
  label: string;
  icon: IconComponent;
}

export interface ISearchFilterProps {
  query: string;
  tab?: string;
  searchValue: string;
  hasActiveFilters: boolean;
  setSearchValue: React.Dispatch<React.SetStateAction<string>>;
  projects: ProjectsListQueryResult;
  importance: TProjectImportanceFilter;
  setImportance: (importance: TProjectImportanceFilter) => void;
  view: TProjectView;
  setView: (view: TProjectView) => void;
  sort: ProjectSort;
  setSort: (sort: ProjectSort) => void;
  onClear: () => void;
}

export interface IQuickHeroProps {
  eyebrow?: {
    label: string;
    icon?: IconComponent;
    href?: string;
  };
  title: string;
  description: string;
  component?: {
    content: React.ReactElement;
    maxWidth?: ContainerVariantsType["size"];
  };
}

export type PreviewImage = { src: string; width: number; height: number };

export type PreviewItem = {
  /** Sanity _id of the project or article. The lookup key (never a list index). */
  id: string;
  /** Tab title in the compact browser frame. */
  title: string;
  /** What the address bar shows. Never an image URL. */
  href: string;
  /** Preferred image: OG image (projects) or Sanity mainImage (articles). */
  image: PreviewImage | null;
  /** Fallback when `image` is missing or fails to load: the Sanity mainImage. */
  fallback: PreviewImage | null;
};

export interface IImagePreviewContextType {
  handleMouseEnter: (id: string, event?: React.MouseEvent) => void;
  handleMouseLeave: () => void;
}

export interface IImagePreviewPortalProps {
  previews: PreviewItem[];
  activeId: string | null;
  maxWidth: number;
}

export interface IImagePreviewProviderProps {
  children: React.ReactNode;
  previews: PreviewItem[];
  maxWidth?: number;
  /** The preview follows each image's height, up to this limit. */
  maxHeight?: number;
}
