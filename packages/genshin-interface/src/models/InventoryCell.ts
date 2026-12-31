import type { ArtifactSlotStats } from "#src/models/ArtifactSlotStats";
import type { ItemArtRegion } from "#src/models/ItemArtRegion";

// An entry of the bag's grid: its id, its item's name in the reader's language, which a screen reader says in place of
// Its art, the regions its art is drawn from, whose tile is its rarity's face alone where it has none, its rarity in
// Stars, its caption, the count of a stack or a weapon's or an artifact's level, whether the bag's destroy mode may
// Destroy it, whether it is a gadget the game lets the player equip to the quick-use slot, whether the bag may use it
// And the most a Use takes where the use chooses an amount, and whether it is ticked for a destroy
export interface InventoryCell {
  amountMaximum?: number | undefined;
  art?: readonly ItemArtRegion[] | undefined;
  caption: string;
  // Only the selected piece needs its affixes formatted and its lock shown.
  getArtifactDetails?: (() => { slotName: string; stats: ArtifactSlotStats }) | undefined;
  id: string;
  isDestroyable: boolean;
  isEquipable: boolean;
  isSelected: boolean;
  isUsable: boolean;
  name: string;
  rarity: number;
  // Only an action that needs one party member asks the player to choose a recipient.
  recipients?: { label: string; options: { id: number; isDisabled: boolean; label: string }[] } | undefined;
}
