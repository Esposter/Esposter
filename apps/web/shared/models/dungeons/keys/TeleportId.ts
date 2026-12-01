import { TeleportId } from "#shared/generated/tiled/propertyTypes/enum/TeleportId";
import { z } from "zod";

export const teleportIdSchema = z.enum(TeleportId) satisfies z.ZodType<TeleportId>;
