import { Element } from "#src/models/shared/Element";
import { z } from "zod";

// An Elemental Monument's element and whether it is timed, as its place gives them. Either is provisional where the
// Wiki gives neither for the monument's kind, and the place says so.
// Until the monument element clip in the roadmap's References sought list measures it
export interface MonumentPlace {
  element: Element;
  isProvisional: boolean;
  isTimed: boolean;
}

export const monumentPlaceSchema = z.object({
  element: z.enum(Element),
  isProvisional: z.boolean(),
  isTimed: z.boolean(),
}) satisfies z.ZodType<MonumentPlace>;
