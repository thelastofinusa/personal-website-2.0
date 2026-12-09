import { defineArrayMember, defineField, defineType } from "sanity";
import { navLinksData } from "@/constants/navigation";
import { formatDate } from "@/lib/utils";

export const projectTags = [
  "Open Source",
  "Web3",
  "Blockchain",
  "Smart Contracts",
  "AI",
  "LLM",
  "Generative AI",
  "Developer",
  "Developer Tools",
  "CLI",
  "SDK",
  "API",
  "SaaS",
  "E-commerce",
  "Education",
  "UI",
  "UX",
  "Frontend",
  "Backend",
  "Full Stack",
  "React",
  "Next.js",
  "Browser Extension",
] as const;

/** Hides a field inside `extraDetails` until "Show Details" is switched on. */
const hiddenUnlessShown = ({ parent }: { parent?: unknown }) =>
  !(parent as { show?: boolean } | undefined)?.show;

export const projectSchema = defineType({
  name: "project",
  title: "Projects",
  type: "document",
  icon: navLinksData("/projects")?.icon,
  fields: [
    /* ------------------------------ Basics ------------------------------ */
    defineField({
      name: "name",
      type: "string",
      title: "Project Name",
    }),
    defineField({
      name: "description",
      type: "text",
      title: "A brief about this project",
    }),
    defineField({
      name: "date",
      type: "datetime",
      title: "When was this project built?",
    }),
    defineField({
      name: "mainImage",
      type: "image",
      title: "Main Image",
      options: {
        hotspot: true,
      },
    }),

    /* ------------------------- Link and preview ------------------------- */
    defineField({
      name: "url",
      type: "url",
      title: "Project Url",
    }),
    defineField({
      name: "embeddable",
      type: "boolean",
      title: "Allow live preview",
      description:
        'Turn this off if the site blocks being shown in an iframe (sends an X-Frame-Options or CSP frame-ancestors header). This skips the preview attempt entirely and shows an "open in new tab" card instead — no failed load, no wasted wait.',
      initialValue: true,
    }),

    /* ----------------------- Listing and categories ---------------------- */
    defineField({
      name: "tags",
      type: "array",
      title: "Tags",
      of: [{ type: "string" }],
      options: {
        list: projectTags.map((tag) => ({
          title: tag,
          value: tag,
        })),
        layout: "grid",
      },
      validation: (Rule) =>
        Rule.required()
          .min(1)
          .max(5)
          .error("You can select between 1 and 5 tags"),
    }),
    defineField({
      name: "filters",
      title: "Project Filters",
      type: "array",
      of: [{ type: "reference", to: [{ type: "projectFilter" }] }],
      options: { layout: "tags" },
      validation: (Rule) => Rule.max(3).error("You can add up to 3 filters"),
    }),
    defineField({
      name: "featured",
      type: "boolean",
      title: "Featured",
      description: "Show this project in the featured projects section.",
      initialValue: false,
    }),
    defineField({
      name: "importance",
      type: "string",
      title: "Importance",
      description:
        "Important projects appear first; less important projects are grouped below.",
      initialValue: "important",
      options: {
        list: [
          { title: "Important", value: "important" },
          { title: "Less Important", value: "less-important" },
        ],
        layout: "radio",
      },
    }),

    /* ------------------------ Project page (last) ------------------------ */
    defineField({
      name: "extraDetails",
      title: "Extra Details",
      type: "object",
      description:
        "Give this project its own page at /projects/<slug>. Off by default: while it is off, clicking the project opens its Project Url instead.",
      options: { collapsible: true, collapsed: false },
      initialValue: { show: false },
      fields: [
        defineField({
          name: "show",
          type: "boolean",
          title: "Show Details",
          description:
            "Turn this on to enable the project page and fill in the fields below.",
          initialValue: false,
        }),
        defineField({
          name: "slug",
          type: "slug",
          title: "Slug",
          description:
            "The page address, e.g. kobo-ledger becomes /projects/kobo-ledger.",
          options: {
            maxLength: 96,
            source: (doc) => (doc as { name?: string })?.name || "",
          },
          hidden: hiddenUnlessShown,
          validation: (Rule) =>
            Rule.custom((value, context) => {
              const parent = context.parent as { show?: boolean } | undefined;
              if (parent?.show && !value?.current) {
                return "A slug is required when details are shown";
              }
              return true;
            }),
        }),
        defineField({
          name: "status",
          type: "string",
          title: "Status",
          options: {
            list: [
              { title: "Live", value: "Live" },
              { title: "In progress", value: "In progress" },
              { title: "Open source", value: "Open source" },
              { title: "Archived", value: "Archived" },
            ],
            layout: "radio",
          },
          initialValue: "Live",
          hidden: hiddenUnlessShown,
        }),
        defineField({
          name: "category",
          type: "string",
          title: "Category / Type",
          description: "e.g. Product, Developer tools, Design systems.",
          hidden: hiddenUnlessShown,
        }),
        defineField({
          name: "role",
          type: "string",
          title: "Role",
          description: "Your role on the project, e.g. Design & engineering.",
          hidden: hiddenUnlessShown,
        }),
        defineField({
          name: "duration",
          type: "string",
          title: "Duration",
          description: "How long the project took, e.g. 10 weeks or Ongoing.",
          hidden: hiddenUnlessShown,
        }),
        defineField({
          name: "repoUrl",
          type: "url",
          title: "Repository URL",
          hidden: hiddenUnlessShown,
        }),
        defineField({
          name: "overview",
          type: "text",
          title: "Overview",
          description: "Markdown. Rendered in the overview section.",
          rows: 8,
          hidden: hiddenUnlessShown,
        }),
        defineField({
          name: "highlights",
          type: "array",
          title: "Highlights",
          hidden: hiddenUnlessShown,
          validation: (Rule) => Rule.max(6),
          of: [
            defineArrayMember({
              type: "object",
              fields: [
                defineField({ name: "title", type: "string", title: "Title" }),
                defineField({
                  name: "body",
                  type: "text",
                  title: "Body (Markdown)",
                  rows: 3,
                }),
              ],
              preview: { select: { title: "title", subtitle: "body" } },
            }),
          ],
        }),
        defineField({
          name: "story",
          type: "array",
          title: "Story",
          hidden: hiddenUnlessShown,
          validation: (Rule) => Rule.max(5),
          of: [
            defineArrayMember({
              type: "object",
              fields: [
                defineField({
                  name: "label",
                  type: "string",
                  title: "Label",
                  description: "e.g. Challenge, Approach, Outcome.",
                }),
                defineField({ name: "title", type: "string", title: "Title" }),
                defineField({
                  name: "body",
                  type: "text",
                  title: "Body (Markdown)",
                  rows: 4,
                }),
              ],
              preview: { select: { title: "title", subtitle: "label" } },
            }),
          ],
        }),
        defineField({
          name: "gallery",
          type: "array",
          title: "Gallery",
          hidden: hiddenUnlessShown,
          validation: (Rule) => Rule.max(12),
          of: [
            defineArrayMember({
              type: "image",
              title: "Image",
              options: { hotspot: true },
              fields: [
                defineField({
                  name: "alt",
                  type: "string",
                  title: "Alternative Text",
                  validation: (Rule) =>
                    Rule.required().error("Alt text is required"),
                }),
                defineField({
                  name: "caption",
                  type: "string",
                  title: "Caption",
                }),
              ],
              preview: {
                select: { title: "alt", subtitle: "caption", media: "asset" },
              },
            }),
          ],
        }),
        defineField({
          name: "stack",
          type: "array",
          title: "Tech Stack",
          hidden: hiddenUnlessShown,
          of: [
            defineArrayMember({
              type: "object",
              fields: [
                defineField({
                  name: "group",
                  type: "string",
                  title: "Group",
                  description: "e.g. Frontend, Tooling, Services.",
                }),
                defineField({
                  name: "items",
                  type: "array",
                  title: "Items",
                  of: [{ type: "string" }],
                  options: { layout: "tags" },
                }),
              ],
              preview: {
                select: { title: "group", items: "items" },
                prepare: ({ title, items }) => ({
                  title,
                  subtitle: Array.isArray(items) ? items.join(", ") : "",
                }),
              },
            }),
          ],
        }),
      ],
    }),
  ],
  preview: {
    select: {
      title: "name",
      media: "mainImage",
      date: "date",
      featured: "featured",
      importance: "importance",
      show: "extraDetails.show",
      slug: "extraDetails.slug.current",
    },
    prepare({ title, media, date, featured, importance, show, slug }) {
      const hasPage = Boolean(show && slug);
      const isLessImportant = importance === "less-important";

      const markers = [featured ? "★" : null, hasPage ? "↗" : null].filter(
        Boolean,
      );

      return {
        title: [title || "Untitled Project", ...markers].join(" "),
        subtitle: [
          isLessImportant ? "Less important" : "Important",
          hasPage ? "Extra" : null,
          date ? formatDate(date) : null,
        ]
          .filter(Boolean)
          .join(" • "),
        media,
      };
    },
  },
});
