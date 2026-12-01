import { Area } from "#shared/generated/tiled/propertyTypes/enum/Area";
import { z } from "zod";

export const areaSchema = z.enum(Area) satisfies z.ZodType<Area>;
