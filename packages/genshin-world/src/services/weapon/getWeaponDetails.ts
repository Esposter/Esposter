import type { Weapon } from "#src/models/weapon/Weapon";
import type { WeaponData } from "#src/models/weapon/WeaponData";
import type { InventoryWeaponDetails } from "genshin-interface";
import type { GameText } from "genshin-text";

import { Attribute } from "#src/models/character/Attribute";
import { formatAttributeValue } from "#src/services/character/formatAttributeValue";
import { formatWholeNumber } from "#src/services/character/formatWholeNumber";
import { getAttributeLabel } from "#src/services/character/getAttributeLabel";
import { getSecondaryAttribute } from "#src/services/character/getSecondaryAttribute";
import { getWeaponAttributeTotals } from "#src/services/weapon/getWeaponAttributeTotals";
import { getWeaponPassive } from "#src/services/weapon/getWeaponPassive";
import { WeaponTypeNameGameTextKeyMap } from "#src/services/weapon/WeaponTypeNameGameTextKeyMap";
import { GameTextKey, splitGameTextColors } from "genshin-text";

// A weapon's words and figures as its panels draw them, each read the way the Weapon screen reads it: its kind, its
// Base ATK and secondary attribute at its level and phase, its description read from the names by its text hash, and
// Its passive's name and the text of the rank it holds, split into the runs its colour tags make. A description the
// Names do not hold yet, which every name is until its names are published, reads as empty
export const getWeaponDetails = (
  weapon: Weapon,
  weaponData: WeaponData,
  weaponGrowCurveMap: ReadonlyMap<string, readonly number[]>,
  gameText: GameText,
  nameText: Readonly<Record<string, string>>,
): InventoryWeaponDetails => {
  const attributeTotalMap = getWeaponAttributeTotals(weaponData, weaponGrowCurveMap, weapon.level, weapon.ascension);
  const secondaryAttribute = getSecondaryAttribute(weaponData);
  const passive = getWeaponPassive(weaponData, weapon.refinement, nameText);
  return {
    baseAttack: {
      label: gameText[GameTextKey.AttributeBaseAttack],
      value: formatWholeNumber(attributeTotalMap[Attribute.BaseAttack]),
    },
    description: nameText[weaponData.descriptionTextHash] || "",
    kind: gameText[WeaponTypeNameGameTextKeyMap[weaponData.weaponType]],
    passiveDescription: splitGameTextColors(passive?.rows.find(({ isHeld }) => isHeld)?.description ?? ""),
    passiveName: passive?.name ?? "",
    refinement: weapon.refinement,
    secondaryStat: {
      label: getAttributeLabel(secondaryAttribute, gameText),
      value:
        secondaryAttribute === undefined
          ? ""
          : formatAttributeValue(secondaryAttribute, attributeTotalMap[secondaryAttribute]),
    },
  };
};
