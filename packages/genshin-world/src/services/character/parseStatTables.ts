import type { RawStatTables } from "#src/models/character/RawStatTables";
import type { StatTables } from "#src/models/character/StatTables";

import { artifactMainAffixCurveSchema } from "#src/models/artifact/ArtifactMainAffixCurve";
import { artifactRarityDataSchema } from "#src/models/artifact/ArtifactRarityData";
import { artifactSetDataSchema } from "#src/models/artifact/ArtifactSetData";
import { characterDataSchema } from "#src/models/character/CharacterData";
import { masterlessLevelLiftSchema } from "#src/models/character/MasterlessLevelLift";
import { levelCoefficientSchema } from "#src/models/combat/LevelCoefficient";
import { expMaterialSchema } from "#src/models/inventory/ExpMaterial";
import { weaponDataSchema } from "#src/models/weapon/WeaponData";
import { parseKeyedMap } from "#src/services/character/parseKeyedMap";
import { toLevelCoefficientTables } from "#src/services/combat/toLevelCoefficientTables";
import { z } from "zod";

const growCurveRecordSchema = z.record(z.string(), z.array(z.number()));

export const parseStatTables = ({
  artifactExpMaterials,
  artifactMainAffixCurves,
  artifactRarities,
  artifactSets,
  characterExpMaterials,
  characterExpToNext,
  characterGrowCurves,
  characters,
  forgeQueuePlayerLevels,
  levelCoefficientTables,
  masterlessLevelLifts,
  weaponEnhancementOres,
  weaponGrowCurves,
  weapons,
}: RawStatTables): StatTables => ({
  artifactExpMaterialMap: parseKeyedMap(expMaterialSchema, artifactExpMaterials, "id"),
  artifactMainAffixCurves: z.array(artifactMainAffixCurveSchema).parse(artifactMainAffixCurves),
  artifactRarityDataMap: parseKeyedMap(artifactRarityDataSchema, artifactRarities, "rarity"),
  artifactSetDataMap: parseKeyedMap(artifactSetDataSchema, artifactSets, "id"),
  characterDataMap: parseKeyedMap(characterDataSchema, characters, "id"),
  characterExpMaterials: z.array(expMaterialSchema).parse(characterExpMaterials),
  characterExpToNext: z.array(z.number()).parse(characterExpToNext),
  characterGrowCurveMap: new Map(Object.entries(growCurveRecordSchema.parse(characterGrowCurves))),
  forgeQueuePlayerLevels: z.array(z.int().positive()).parse(forgeQueuePlayerLevels),
  levelCoefficientTables: toLevelCoefficientTables(z.array(levelCoefficientSchema).parse(levelCoefficientTables)),
  masterlessLevelLiftMap: parseKeyedMap(masterlessLevelLiftSchema, masterlessLevelLifts, "fromLevel"),
  weaponDataMap: parseKeyedMap(weaponDataSchema, weapons, "id"),
  weaponEnhancementOres: z.array(expMaterialSchema).parse(weaponEnhancementOres),
  weaponGrowCurveMap: new Map(Object.entries(growCurveRecordSchema.parse(weaponGrowCurves))),
});
