import type { RouteParamName } from "#src/models/router/RouteParamName";
import type { RouteLocationNormalized } from "vue-router";
import type { z } from "zod";

import { getRouteParam } from "#src/util/router/getRouteParam";

// The validate hook of a page whose segment is an identifier: the segment must parse with the schema
export const createRouteParamValidator =
  (idSchema: z.ZodType, paramName: RouteParamName) => async (route: RouteLocationNormalized) =>
    (await idSchema.safeParseAsync(getRouteParam(route.params, paramName))).success;
