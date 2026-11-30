import type { EnemyTemplateMaterial } from "#src/models/enemy/EnemyTemplateMaterial";

import { enemyTemplateMaterialSchema } from "#src/models/enemy/EnemyTemplateMaterial";
import { z } from "zod";

// Where a kind's defeat takes its drops from, as its wiki article names it: a drop family's table, the materials of a
// Drops template, a boss's reward, which its blossom gives and its defeat does not drop, or none, for a kind whose
// Article names no drop family, template or reward
export type EnemyDropSource =
  | { materials: EnemyTemplateMaterial[]; type: typeof EnemyDropSourceType.Template }
  | { type: typeof EnemyDropSourceType.BossReward }
  | { type: typeof EnemyDropSourceType.Family }
  | { type: typeof EnemyDropSourceType.None };

export const EnemyDropSourceType = {
  BossReward: "bossReward",
  Family: "family",
  None: "none",
  Template: "template",
} as const;
export type EnemyDropSourceType = (typeof EnemyDropSourceType)[keyof typeof EnemyDropSourceType];

export const enemyDropSourceSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal(EnemyDropSourceType.BossReward) }),
  z.object({ materials: z.array(enemyTemplateMaterialSchema), type: z.literal(EnemyDropSourceType.Template) }),
  z.object({ type: z.literal(EnemyDropSourceType.Family) }),
  z.object({ type: z.literal(EnemyDropSourceType.None) }),
]) satisfies z.ZodType<EnemyDropSource>;
