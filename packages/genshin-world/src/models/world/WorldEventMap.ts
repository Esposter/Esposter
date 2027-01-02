import type { AchievementEvent } from "#src/models/achievement/AchievementEvent";
import type { Reaction } from "#src/models/combat/Reaction";
import type { Enemy } from "#src/models/enemy/Enemy";
import type { ClearedCamp } from "#src/models/exploration/ClearedCamp";
import type { Inventory } from "#src/models/inventory/Inventory";
import type { PartyHealthChange } from "#src/models/party/PartyHealthChange";
import type { Quest } from "#src/models/quest/Quest";
import type { QuestEvent } from "#src/models/quest/QuestEvent";
import type { QuestProgress } from "#src/models/quest/QuestProgress";
import type { Tip } from "#src/models/tip/Tip";
import type { WorldJumpPose } from "#src/models/world/WorldJumpPose";

// Every reaction one world system has to another, by its name, with the payload its listeners are handed. A system
// Emits what it did, and each system that reads it listens, so none calls another's state directly
export interface WorldEventMap {
  achievementEvents: (events: AchievementEvent[]) => void;
  bagChange: (inventory: Inventory) => void;
  chestOpened: () => void;
  // A camp whose last enemy is defeated, with the point it stands at, which the save keeps as cleared
  clearCamp: (camp: ClearedCamp) => void;
  defeatEnemy: (enemy: Enemy) => void;
  // The first unlock of a domain entrance, by the entry id it enters. A domain's weekly boss entrance opens by its
  // Quests, so it raises none
  domainEntryUnlocked: (entryId: number) => void;
  // The party entering combat, once an enemy is aggravated on it
  enterCombat: () => void;
  // A quest's progress moving from its progress before to the one that finishes it, emitted once on that move
  finishQuest: (quest: Quest, progress: QuestProgress, nextProgress: QuestProgress) => void;
  // A gathering point picked up into the bag, by the id of the item it gave: the only pick up that earns a collected
  // Item
  gatheringPickedUp: (itemId: string) => void;
  // The party leaving combat, once no enemy has been aggravated on it for the grace period
  leaveCombat: () => void;
  // The first collection of an Oculus, which the save keeps as found
  oculusFound: () => void;
  // A main quest finished, by its id, once its last step is done. A Reputation request finishes no main quest
  parentQuestFinish: (mainId: string) => void;
  partyHealthChanged: (change: PartyHealthChange) => void;
  // The team brought back by the game over screen's revive, which the session jumps to the nearest waypoint
  partyRevived: () => void;
  pickUpMora: () => void;
  questEvent: (event: QuestEvent) => void;
  // A reaction a hit or a tick triggered on an enemy, which the Spiral Abyss's period blessings answer
  reactionTriggered: (enemy: Enemy, reactions: Reaction[]) => void;
  // An enemy whose shield a hit broke, emitted once for each time its shield breaks
  shieldBreak: (enemy: Enemy) => void;
  // The player jumping to a waypoint, a landmark or a map point, with the pose the character is placed at
  teleport: (pose: WorldJumpPose) => void;
  // A tip the world shows for the first time in the save, with the tip it shows
  tipShown: (tip: Tip) => void;
  // The World Level the player reaches, once for each level a rank or an ascension quest moves the World Level past
  worldLevelUp: (worldLevel: number) => void;
}
