// A weapon's details in the bag's detail panel, each word and text already in the reader's language.
// They are its kind, its base ATK and its secondary stat, each as a label and a value.
// Its passive's name and the held rank's description, split into its coloured runs, its refinement rank and its
// Description follow.
export interface InventoryWeaponDetails {
  baseAttack: { label: string; value: string };
  description: string;
  kind: string;
  passiveDescription: { color: string; text: string }[];
  passiveName: string;
  refinement: number;
  secondaryStat: { label: string; value: string };
}
