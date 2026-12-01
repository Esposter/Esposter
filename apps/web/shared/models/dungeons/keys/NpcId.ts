import { NpcId } from "#shared/generated/tiled/propertyTypes/enum/NpcId";
import { z } from "zod";

export const npcIdSchema = z.enum(NpcId) satisfies z.ZodType<NpcId>;
