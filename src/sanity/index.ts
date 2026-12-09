import type { SchemaTypeDefinition } from "sanity";
import { articleSchema } from "./schemas/article.schema";
import { articleUrlSchema } from "./schemas/articleUrl.schema";
import { blockContentType } from "./schemas/blockContentType";
import { dailyAppSchema } from "./schemas/dailyApp.schema";
import { extraDetailsSchema } from "./schemas/extraDetails.schema";
import { projectSchema } from "./schemas/project.schema";
import { projectFilterSchema } from "./schemas/projectFilter.schema";
import { snapshotSchema } from "./schemas/snapshot.schema";
import { testimonialSchema } from "./schemas/testimonial.schema";
import { timelineSchema } from "./schemas/timeline.schema";

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [
    blockContentType,
    projectSchema,
    projectFilterSchema,
    extraDetailsSchema,
    articleSchema,
    articleUrlSchema,
    timelineSchema,
    dailyAppSchema,
    snapshotSchema,
    testimonialSchema,
  ],
};
