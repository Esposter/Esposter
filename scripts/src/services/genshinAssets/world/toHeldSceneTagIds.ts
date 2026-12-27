import type { ExcelClientSceneTagRow } from "#src/models/genshinAssets/world/ExcelClientSceneTagRow";
import type { ExcelSceneTagRow } from "#src/models/genshinAssets/world/ExcelSceneTagRow";

import { OPEN_WORLD_SCENE_ID } from "#src/services/genshinAssets/shared/constants";
import { getSceneTagId } from "#src/services/genshinAssets/world/getSceneTagId";
import { normalizeString } from "@esposter/shared";

const TRUE_TERM = "true";
// The ids of the scene tags that hold in the open world as a player first finds it: those the game marks valid by
// Default, and those whose expression over them is met. An event's tag, a later step of a quest's and one the dump does
// Not name hold nothing
export const toHeldSceneTagIds = (
  sceneTags: readonly ExcelSceneTagRow[],
  clientSceneTags: readonly ExcelClientSceneTagRow[],
): Set<number> => {
  const defaultNames = new Set(
    sceneTags
      .filter(({ isDefaultValid, sceneId }) => isDefaultValid && sceneId === OPEN_WORLD_SCENE_ID)
      .map(({ sceneTagName }) => sceneTagName),
  );
  const checkIsTermMet = (term: string): boolean =>
    term.startsWith("!")
      ? !checkIsTermMet(normalizeString(term.slice(1)))
      : term === TRUE_TERM || defaultNames.has(term);
  const checkIsMet = (expression: string): boolean =>
    expression
      .replaceAll(/[()]/gu, "")
      .split("||")
      .some((terms) => terms.split("&&").every((term) => checkIsTermMet(normalizeString(term))));
  const names = new Set(defaultNames);
  for (const { sceneId, sceneTagExpression, sceneTagName } of clientSceneTags) {
    if (sceneId !== OPEN_WORLD_SCENE_ID || !sceneTagExpression) continue;
    if (checkIsMet(sceneTagExpression)) names.add(sceneTagName);
    else names.delete(sceneTagName);
  }
  return new Set(Array.from(names, (name) => getSceneTagId(name)));
};
