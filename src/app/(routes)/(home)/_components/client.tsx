/** biome-ignore-all lint/suspicious/noArrayIndexKey: ignore */
"use client";

import { AnimatePresence, motion } from "motion/react";
import type { Route } from "next";
import Link from "next/link";
import type React from "react";
import { ImagePreviewProvider } from "@/components/provider/preview";
import { LivePreviewProvider } from "@/components/provider/live-preview";
import { useSoundFx } from "@/components/provider/sound-fx";
import { Button } from "@/components/reusable/shadcn/button";
import { ContactComp } from "@/components/shared/contact";
import { Container } from "@/components/shared/container";
import { CurveThingy } from "@/components/shared/curve-thingy";
import { ProjectsView } from "@/components/shared/projects-view";
import { TextContent } from "@/components/shared/text-content";
import { navLinksData } from "@/constants/navigation";
import { parentVariants, workItemVariants } from "@/constants/variants";
import type { PreviewItem } from "@/types";
import type {
  ProjectFiltersListQueryResult,
  ProjectsListQueryResult,
} from "~/sanity.types";
import { HomeHero } from "./hero";

const aboutContent = `
I spend my time on **Frontend**, **Web3**, and **Developer Experience**—building interfaces, hooking up APIs and smart contracts, and occasionally staring at the screen trying to figure out why something broke for no apparent reason.

Lately, I've been diving into **AI**, building **open-source** tools, and experimenting with ways to make software development a bit smoother and a lot more fun.`;

export const HomeClientPage: React.FC<{
  projects: ProjectsListQueryResult;
  projectFilters: ProjectFiltersListQueryResult;
  previews: PreviewItem[];
}> = ({ projectFilters, projects, previews }) => {
  const { play } = useSoundFx();

  const projectsRoute = navLinksData("/projects");
  const ProjectIcon = projectsRoute?.icon;
  const aboutRoute = navLinksData("/about");
  const AboutIcon = aboutRoute?.icon;

  if (projects.length === 0) return null;

  const tabFilters: ProjectFiltersListQueryResult = [
    {
      _id: "first-all",
      slug: "all",
      name: "All",
      description: "Everything I’ve built",
      icon: "StackPerspective",
    },
    ...projectFilters,
  ];

  return (
    <div className="bg-background flex-1 overflow-x-clip">
      <section className="sticky top-0 flex-1 md:h-dvh">
        <Container className="h-full" size="xs">
          <HomeHero />
        </Container>
      </section>

      <CurveThingy tCurve tMargin>
        <motion.div
          variants={parentVariants}
          initial="hidden"
          whileInView="visible"
          className="flex flex-col gap-10 pt-20 sm:pt-30 md:pt-36"
        >
          <Container size="xs">
            <TextContent content={aboutContent} />
          </Container>

          <Container size="md">
            {projects.length > 0 && (
              <AnimatePresence mode="popLayout">
                <motion.div
                  variants={workItemVariants}
                  initial="hidden"
                  whileInView="visible"
                  exit="exit"
                  layout
                  className="relative"
                >
                  <Link
                    href={aboutRoute?.href as Route}
                    onClick={() => play("forward")}
                    className="wrapper mx-auto flex w-max items-center"
                  >
                    <Button variant="inverse">
                      <span>{aboutRoute?.action}</span>
                    </Button>
                    <Button variant="inverse" size="icon">
                      {AboutIcon && <AboutIcon />}
                    </Button>
                  </Link>
                </motion.div>
              </AnimatePresence>
            )}
          </Container>
        </motion.div>

        <LivePreviewProvider projects={projects}>
          <div className="flex flex-col gap-8 md:gap-12">
            <ImagePreviewProvider previews={previews}>
              <ProjectsView
                projects={projects}
                tabFilters={tabFilters}
                activeTab="all"
              />
            </ImagePreviewProvider>

            <Container size="md">
              {projects.length > 0 && (
                <AnimatePresence mode="popLayout">
                  <motion.div
                    variants={workItemVariants}
                    initial="hidden"
                    whileInView="visible"
                    exit="exit"
                    layout
                    className="relative"
                  >
                    <Link
                      href={projectsRoute?.href as Route}
                      onClick={() => play("forward")}
                      className="wrapper mx-auto flex w-max items-center"
                    >
                      <Button variant="inverse">
                        <span>{projectsRoute?.action}</span>
                      </Button>
                      <Button variant="inverse" size="icon">
                        {ProjectIcon && <ProjectIcon />}
                      </Button>
                    </Link>
                  </motion.div>
                </AnimatePresence>
              )}
            </Container>
          </div>
        </LivePreviewProvider>

        <ContactComp from="Home" />
      </CurveThingy>
    </div>
  );
};
