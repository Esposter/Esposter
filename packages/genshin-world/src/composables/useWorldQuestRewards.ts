import type { Character } from "#src/models/character/Character";
import type { QuestRewardItem } from "#src/models/quest/QuestRewardItem";

import { gainCharacterExp } from "#src/services/character/gainCharacterExp";
import { grantQuestRewards } from "#src/services/quest/grantQuestRewards";
import { useWorldAdventureRankStore } from "#src/store/progression/adventureRank";
import { useWorldPartyStore } from "#src/store/progression/party";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { storeToRefs } from "pinia";

// Each quest's finish pays its rewards as it finishes: the bag and the wallet take the items, the Adventure Rank takes
// The Adventure EXP after them, so the rank reads the wallet they left, and the deployed team's characters take the
// Character EXP. A finish is recorded once, so a reload pays nothing
export const useWorldQuestRewards = () => {
  const worldTablesStore = useWorldTablesStore();
  // A character's level cap is the max level of its ascension phase in the game's stat tables
  const getMaxLevel = (character: Character) =>
    worldTablesStore.statTables.characterDataMap.get(character.id)?.ascensionPhases[character.ascension]?.maxLevel ?? 0;
  const worldPartyStore = useWorldPartyStore();
  const { characters, deployedCharacterIds } = storeToRefs(worldPartyStore);
  const worldSessionStore = useWorldSessionStore();
  const { inventory, wallet } = storeToRefs(worldSessionStore);
  const { events, setInventory, setWallet } = worldSessionStore;
  const worldAdventureRankStore = useWorldAdventureRankStore();
  const { gainWorldAdventureExp } = worldAdventureRankStore;
  // A reward is paid through one path, whether a quest finishes or a talk gives it
  const grantRewards = (rewards: QuestRewardItem[]) => {
    const granted = grantQuestRewards(
      rewards,
      inventory.value,
      wallet.value,
      worldSessionStore.nameText,
      worldSessionStore.materialDataMap,
      worldSessionStore.itemRooms,
    );
    setInventory(granted.inventory);
    setWallet(granted.wallet);
    if (granted.characterExp > 0)
      characters.value = gainCharacterExp(
        characters.value,
        deployedCharacterIds.value,
        granted.characterExp,
        getMaxLevel,
        worldTablesStore.statTables.characterExpToNext,
      );
    if (granted.adventureExp > 0) gainWorldAdventureExp(granted.adventureExp);
  };
  events.on("finishQuest", ({ rewards }) => {
    grantRewards(rewards);
  });
  return { grantRewards };
};
