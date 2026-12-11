import type { Kit } from "#src/models/kit/Kit";
import type { KitAction } from "#src/models/kit/KitAction";

// Every action a kit's plunge plays: its low and high plunges, and each plunge variant's
export const getKitPlungeActions = (kit: Kit): KitAction[] => [
  kit.lowPlunge,
  kit.highPlunge,
  ...(kit.plungeVariants ?? []).map(({ action }) => action),
];
