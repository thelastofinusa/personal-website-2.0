import { defineType } from "sanity";

export const extraDetailsSchema = defineType({
  name: "extraDetails",
  title: "Extra Details",
  type: "object",
  description:
    "Optional extended details for a project. Stored on the project itself, so other projects never see it.",
  fields: [
    {
      name: "slug",
      type: "slug",
      title: "Slug",
      description:
        "Optional public slug, e.g. kobo-ledger. Projects with a slug link to /projects/<slug> instead of their external URL.",
      options: {
        maxLength: 96,
        source: (doc) => (doc as { name?: string })?.name || "",
      },
    },
    {
      name: "show",
      type: "boolean",
      title: "Show Details",
      description:
        "When off, this project won't have a detail page and links directly to its external URL instead.",
      initialValue: true,
    },
    {
      name: "repoUrl",
      type: "url",
      title: "Repository URL",
    },
    {
      name: "status",
      type: "string",
      title: "Status",
      description: "Live, In progress, Open source or Archived.",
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
    },
    {
      name: "role",
      type: "string",
      title: "Role",
      description: "Your role on the project, e.g. Design & engineering.",
    },
    {
      name: "duration",
      type: "string",
      title: "Duration",
      description: "How long the project took, e.g. 10 weeks or Ongoing.",
    },
    {
      name: "category",
      type: "string",
      title: "Category / Type",
      description: "e.g. Product, Developer tools, Design systems.",
    },
    {
      name: "overview",
      type: "text",
      title: "Overview",
      description: "Short Markdown intro rendered in the overview section.",
    },
    {
      name: "highlights",
      type: "array",
      title: "Highlights",
      of: [
        {
          type: "object",
          fields: [
            { name: "title", type: "string", title: "Title" },
            { name: "body", type: "text", title: "Body (Markdown)" },
          ],
        },
      ],
    },
    {
      name: "story",
      type: "array",
      title: "Story",
      of: [
        {
          type: "object",
          fields: [
            {
              name: "label",
              type: "string",
              title: "Label",
              description: "e.g. Challenge, Approach, Outcome.",
            },
            { name: "title", type: "string", title: "Title" },
            { name: "body", type: "text", title: "Body (Markdown)" },
          ],
        },
      ],
    },
    {
      name: "gallery",
      type: "array",
      title: "Gallery",
      of: [
        {
          type: "image",
          title: "Image",
          options: { hotspot: true },
          fields: [
            { name: "alt", type: "string", title: "Alternative Text" },
            { name: "caption", type: "string", title: "Caption" },
          ],
        },
      ],
    },
    {
      name: "stack",
      type: "array",
      title: "Tech Stack",
      of: [
        {
          type: "object",
          fields: [
            {
              name: "group",
              type: "string",
              title: "Group",
              description: "e.g. Frontend, Tooling, Services.",
            },
            {
              name: "items",
              type: "array",
              title: "Items",
              of: [{ type: "string" }],
            },
          ],
        },
      ],
    },
  ],
});
