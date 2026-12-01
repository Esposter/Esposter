import type { TeleportTarget } from "#shared/generated/tiled/propertyTypes/class/TeleportTarget";

import { teleportIdSchema } from "#shared/models/dungeons/keys/TeleportId";
import { tilemapKeySchema } from "#shared/models/dungeons/keys/TilemapKey";
import { z } from "zod";

export const teleportTargetSchema = z.object({
  id: teleportIdSchema,
  tilemapKey: tilemapKeySchema,
}) satisfies z.ZodType<TeleportTarget>;
