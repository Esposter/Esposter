import type { ExcelProudSkillRow } from "#src/models/genshinAssets/stats/ExcelProudSkillRow";

import { toForgeTalent } from "#src/services/genshinAssets/forging/toForgeTalent";
import { getCharacterSkillDepotRows } from "#src/services/genshinAssets/stats/getCharacterSkillDepotRows";
import { readPlayableAvatarRows } from "#src/services/genshinAssets/stats/readPlayableAvatarRows";
import { readSkillDepotMap } from "#src/services/genshinAssets/stats/readSkillDepotMap";
import { readSkillMap } from "#src/services/genshinAssets/stats/readSkillMap";
import { readExcelTable } from "#src/services/genshinText/readExcelTable";
import { GameDataset } from "genshin-world/definitions";

// The forging talent each playable character gives, by the character's id: the forge effect of a proud skill its
// Skill depot opens, as an inherent passive or a constellation, at level one. Published under the forging dataset,
// Read by the forge screen
export const buildForgingTalents = (): Record<string, unknown> => {
  const forgeTalentMap = new Map(
    readExcelTable<ExcelProudSkillRow>("ProudSkillExcelConfigData").flatMap((row) => {
      const forgeTalent = row.level === 1 ? toForgeTalent(row) : undefined;
      return forgeTalent ? [[row.proudSkillGroupId, forgeTalent] as const] : [];
    }),
  );
  const skillDepotMap = readSkillDepotMap();
  const skillMap = readSkillMap();
  return {
    [`${GameDataset.Forging}/talents`]: readPlayableAvatarRows()
      .flatMap((avatarRow) => {
        const forgeTalent = getCharacterSkillDepotRows(avatarRow, skillDepotMap, skillMap)
          .flatMap(({ inherentProudSkillOpens, talents }) =>
            [...inherentProudSkillOpens.map(({ proudSkillGroupId }) => proudSkillGroupId), ...talents].flatMap(
              (groupId) => forgeTalentMap.get(groupId) ?? [],
            ),
          )
          .at(0);
        return forgeTalent ? [{ characterId: avatarRow.id, ...forgeTalent }] : [];
      })
      .toSorted((firstTalent, secondTalent) => firstTalent.characterId - secondTalent.characterId),
  };
};
