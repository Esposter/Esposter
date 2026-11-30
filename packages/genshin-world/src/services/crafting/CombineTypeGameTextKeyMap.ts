import {
  COMBINE_TYPE_CHARACTER_TALENT_MATERIAL,
  COMBINE_TYPE_ENHANCEMENT,
  COMBINE_TYPE_WEAPON_ASCENSION,
} from "#src/services/crafting/constants";
import { GameTextKey } from "genshin-text";

// The game's own name for each combine type's tab on the bench, by the combine type the recipe table files it under
export const CombineTypeGameTextKeyMap: Record<number, GameTextKey> = {
  4: GameTextKey.CombineTypePotion,
  5: GameTextKey.CombineTypeCharacterAscension,
  6: GameTextKey.CombineTypeConsumable,
  9: GameTextKey.CombineTypeTransfiguredDreams,
  10: GameTextKey.CombineTypeBait,
  12: GameTextKey.CombineTypeFood,
  [COMBINE_TYPE_CHARACTER_TALENT_MATERIAL]: GameTextKey.CombineTypeCharacterTalent,
  [COMBINE_TYPE_ENHANCEMENT]: GameTextKey.CombineTypeEnhancement,
  [COMBINE_TYPE_WEAPON_ASCENSION]: GameTextKey.CombineTypeWeaponAscension,
};
