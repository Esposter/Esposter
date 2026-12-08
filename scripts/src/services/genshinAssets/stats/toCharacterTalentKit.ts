import type { ExcelSkillDepotRow } from "#src/models/genshinAssets/stats/ExcelSkillDepotRow";
import type { ExcelSkillRow } from "#src/models/genshinAssets/stats/ExcelSkillRow";
import type { CharacterTalentKit } from "genshin-world";

import { characterTalentKitSchema, CombatTalent } from "genshin-world/definitions";

// A character's talents from the first of its skill sets that names a proud skill group for each of its three combat
// Talents, the sets given in the order they are read (`getCharacterSkillDepotRows`). Each combat talent is named by its
// Skill, and each passive by its proud skill group's name in `proudSkillNameTextIdMap`. Its passives are the ones that
// Same set opens. A set naming none for one of them is passed over, as the Traveler's own form is, whose Elemental
// Skill and Burst its element forms hold. A passive with no name is left out, and a combat talent whose skill names no
// Text keeps its group without a name, so one nameless entry does not drop the rest of the kit
export const toCharacterTalentKit = (
  characterId: number,
  depotRows: readonly ExcelSkillDepotRow[],
  skillMap: ReadonlyMap<number, ExcelSkillRow>,
  proudSkillNameTextIdMap: ReadonlyMap<number, string>,
): CharacterTalentKit | undefined => {
  const getProudSkillGroupId = (skillId = 0): number => skillMap.get(skillId)?.proudSkillGroupId ?? 0;
  const getSkillNameTextId = (skillId = 0): string => {
    const nameTextMapHash = skillMap.get(skillId)?.nameTextMapHash;
    return nameTextMapHash ? String(nameTextMapHash) : "";
  };
  for (const { energySkill, inherentProudSkillOpens, skills } of depotRows) {
    const [normalAttackSkillId, elementalSkillId] = skills;
    const talentGroupIds = {
      [CombatTalent.ElementalBurst]: getProudSkillGroupId(energySkill),
      [CombatTalent.ElementalSkill]: getProudSkillGroupId(elementalSkillId),
      [CombatTalent.NormalAttack]: getProudSkillGroupId(normalAttackSkillId),
    };
    const talentNameTextIdEntries = [
      [CombatTalent.ElementalBurst, getSkillNameTextId(energySkill)],
      [CombatTalent.ElementalSkill, getSkillNameTextId(elementalSkillId)],
      [CombatTalent.NormalAttack, getSkillNameTextId(normalAttackSkillId)],
    ] as const;
    if (Object.values(talentGroupIds).every((groupId) => groupId > 0))
      return characterTalentKitSchema.parse({
        characterId,
        passives: inherentProudSkillOpens.flatMap(({ needAvatarPromoteLevel, proudSkillGroupId }) => {
          const nameTextId = proudSkillNameTextIdMap.get(proudSkillGroupId);
          return proudSkillGroupId > 0 && nameTextId
            ? [{ nameTextId, phase: needAvatarPromoteLevel, proudSkillGroupId }]
            : [];
        }),
        talentGroupIds,
        talentNames: Object.fromEntries(
          talentNameTextIdEntries
            .filter(([, nameTextId]) => nameTextId)
            .map(([talent, nameTextId]) => [talent, { nameTextId }]),
        ),
      });
  }
  return undefined;
};
