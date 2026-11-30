import type { EnemyDropSource } from "#src/models/enemy/EnemyDropSource";

import { enemyDropSourceSchema } from "#src/models/enemy/EnemyDropSource";
import { EnemyFamily } from "#src/models/enemy/EnemyFamily";
import { EnemyType } from "#src/models/enemy/EnemyType";
import { Element } from "#src/models/shared/Element";
import { z } from "zod";

// A kind's row of the game's monster table: its family and type, its base stats and the level curve that scales each,
// By the curve's own name in the game's curve table, and the share of each element's and physical damage it resists
export interface EnemyKind {
  // The id of the kind's entry in the Archive's Living Beings, which its defeats are counted under
  archiveEntryId: number;
  attackCurve: string;
  baseAttack: number;
  baseDefense: number;
  baseHealth: number;
  defenseCurve: string;
  // Where the kind's defeat takes its drops from, as its wiki article names it, so the reader joins a family or a
  // Template to it
  dropSource: EnemyDropSource;
  elementResistances: Record<Element, number>;
  enemyFamily: EnemyFamily;
  enemyType: EnemyType;
  healthCurve: string;
  // The monster id the kind is read from in the game's monster table, which the regions' camps place or a Spiral Abyss
  // Chamber fights
  id: number;
  // The text id of the kind's name in the game's text, which the names of the world's language are read by
  nameTextId: string;
  physicalResistance: number;
}

export const enemyKindSchema = z.object({
  archiveEntryId: z.int().positive(),
  attackCurve: z.string().min(1),
  baseAttack: z.number().nonnegative(),
  baseDefense: z.number().nonnegative(),
  baseHealth: z.number().positive(),
  defenseCurve: z.string().min(1),
  dropSource: enemyDropSourceSchema,
  elementResistances: z.record(z.enum(Element), z.number()),
  enemyFamily: z.enum(EnemyFamily) satisfies z.ZodType<EnemyFamily>,
  enemyType: z.enum(EnemyType) satisfies z.ZodType<EnemyType>,
  healthCurve: z.string().min(1),
  id: z.int().positive(),
  nameTextId: z.string().min(1),
  physicalResistance: z.number(),
}) satisfies z.ZodType<EnemyKind>;
