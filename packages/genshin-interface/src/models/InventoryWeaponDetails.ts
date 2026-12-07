import type { TextSegment } from "#src/models/TextSegment";

// A weapon's details in the bag's detail panel, each word and text already in the reader's language.
// They are its kind, its base ATK and its secondary stat, each as a label and a value, its level over its phase's cap
// With the ascension phases it holds, its refinement rank as a number and as the game names it.
// Its passive's name and the held rank's description, split into its coloured runs, and its description follow.
export interface InventoryWeaponDetails {
  ascension: number;
  baseAttack: { label: string; value: string };
  description: string;
  kind: string;
  levelText: string;
  passiveDescription: TextSegment[];
  passiveName: string;
  refinement: number;
  refinementText: string;
  secondaryStat: { label: string; value: string };
}
