import {
  AlertTriangle,
  Backpack,
  DocumentText2,
  GalleryWide,
  Gear,
  LinkCircle,
  Note4,
  Star,
} from "reicon-react";
import type { StructureResolver } from "sanity/structure";
import { navLinksData } from "@/constants/navigation";
import { apiVersion } from "./env";

export const structure: StructureResolver = (S) =>
  S.list()
    .title("The Good Stuff")
    .items([
      // ==================================================
      // PROJECTS (Own column with filtered views)
      // ==================================================
      S.listItem()
        .title("Projects")
        .icon(navLinksData("/projects")?.icon)
        .child(
          S.list()
            .title("Projects")
            .items([
              S.documentTypeListItem("project").title("All Projects"),

              S.divider(),

              S.listItem()
                .title("Featured")
                .icon(Star)
                .child(
                  S.documentList()
                    .title("Featured Projects")
                    .apiVersion(apiVersion)
                    .filter('_type == "project" && featured == true')
                    .defaultOrdering([{ field: "date", direction: "desc" }]),
                ),

              S.listItem()
                .title("Important")
                .icon(AlertTriangle)
                .child(
                  S.documentList()
                    .title("Important Projects")
                    .apiVersion(apiVersion)
                    .filter(
                      '_type == "project" && (importance == "important" || !defined(importance))',
                    )
                    .defaultOrdering([{ field: "date", direction: "desc" }]),
                ),

              S.listItem()
                .title("Less Important")
                .icon(Note4)
                .child(
                  S.documentList()
                    .title("Less Important Projects")
                    .apiVersion(apiVersion)
                    .filter(
                      '_type == "project" && importance == "less-important"',
                    )
                    .defaultOrdering([{ field: "date", direction: "desc" }]),
                ),

              S.divider(),

              S.listItem()
                .title("Case Study Pages")
                .icon(DocumentText2)
                .child(
                  S.documentList()
                    .title("Projects with Detail Pages")
                    .apiVersion(apiVersion)
                    .filter(
                      '_type == "project" && extraDetails.show == true && defined(extraDetails.slug.current)',
                    )
                    .defaultOrdering([{ field: "date", direction: "desc" }]),
                ),

              S.divider(),

              S.documentTypeListItem("projectFilter").title("Project Filters"),
            ]),
        ),

      // ==================================================
      // EDITORIAL & SOCIAL PROOF
      // ==================================================
      S.documentTypeListItem("article").title("Articles"),
      S.documentTypeListItem("dailyApp").title("Daily Apps"),
      S.documentTypeListItem("testimonial").title("Testimonials"),

      S.divider(),

      // ==================================================
      // TIMELINE (Own column for Experience & Education)
      // ==================================================
      S.listItem()
        .title("Timeline")
        .icon(navLinksData("/about/timeline")?.icon)
        .child(
          S.list()
            .title("Timeline")
            .items([
              S.documentTypeListItem("timeline").title("All Entries"),

              S.divider(),

              S.listItem()
                .title("Experience")
                .icon(LinkCircle)
                .child(
                  S.documentList()
                    .title("Experience")
                    .apiVersion(apiVersion)
                    .filter('_type == "timeline" && category == "experience"')
                    .defaultOrdering([
                      {
                        field: "items[0].period.start",
                        direction: "desc",
                      },
                    ]),
                ),

              S.listItem()
                .title("Education")
                .icon(Backpack)
                .child(
                  S.documentList()
                    .title("Education")
                    .apiVersion(apiVersion)
                    .filter('_type == "timeline" && category == "education"')
                    .defaultOrdering([
                      {
                        field: "items[0].period.start",
                        direction: "desc",
                      },
                    ]),
                ),
            ]),
        ),

      S.divider(),

      // ==================================================
      // MEDIA & SETTINGS (Own column)
      // ==================================================
      S.listItem()
        .title("Snapshots Gallery")
        .icon(GalleryWide)
        .child(
          S.document().schemaType("snapshot").documentId("aboutPageSnapshots"),
        ),

      S.listItem()
        .title("Settings & Taxonomies")
        .icon(Gear)
        .child(
          S.list()
            .title("Settings & Taxonomies")
            .items([
              S.documentTypeListItem("projectFilter").title("Project Filters"),
              S.documentTypeListItem("articleUrl").title("Article URLs"),
            ]),
        ),
    ]);
