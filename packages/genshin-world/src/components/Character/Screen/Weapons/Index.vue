<script setup lang="ts">
import type { Character } from "#src/models/character/Character";
import type { StatTables } from "#src/models/character/StatTables";
import type { GameText } from "genshin-text";

import { getWeaponDetails } from "#src/services/weapon/getWeaponDetails";
import { CharacterMenuWeapons } from "genshin-interface";
import { fillGameTextValues, GameTextKey } from "genshin-text";
import { computed } from "vue";

interface Props {
  // The character whose weapon the panel shows, the one it wields at its level and phase
  character: Character;
  gameText: GameText;
  // The names the stat tables cite, in the reader's language, by their text id
  nameText: Readonly<Record<string, string>>;
  // The game's tables the weapon's base ATK and the attribute it grows beside it are read from
  statTables: StatTables;
}

const { character, gameText, nameText, statTables } = defineProps<Props>();
// The weapon the character wields at its level and phase: its name, base ATK and secondary attribute, as the Weapons
// Tab shows them
const weaponPanel = computed(() => {
  const weapon = character.weapon;
  const weaponData = weapon && statTables.weaponDataMap.get(weapon.id);
  if (!weapon || !weaponData) return undefined;
  const details = getWeaponDetails(weapon, weaponData, statTables.weaponGrowCurveMap, gameText, nameText);
  const maxLevel = weaponData.ascensionPhases[weapon.ascension]?.maxLevel ?? weapon.level;
  return {
    ascension: weapon.ascension,
    baseAttack: details.baseAttack.value,
    baseAttackLabel: details.baseAttack.label,
    enhanceLabel: gameText[GameTextKey.WeaponEnhance],
    kind: details.kind,
    levelText: fillGameTextValues(gameText[GameTextKey.LevelFormat], `${weapon.level}/${maxLevel}`),
    name: nameText[weaponData.nameTextId] || "",
    // The held rank's description, split into the runs its colour tags make, which the panel draws beneath the name
    passiveDescription: details.passiveDescription,
    passiveName: details.passiveName,
    rarity: weaponData.rarity,
    refinement: weapon.refinement,
    subStatLabel: details.secondaryStat.label,
    subStatValue: details.secondaryStat.value,
    switchLabel: gameText[GameTextKey.QuickSwapSwitch],
  };
});
</script>

<template>
  <CharacterMenuWeapons v-if="weaponPanel" :="weaponPanel" />
</template>
