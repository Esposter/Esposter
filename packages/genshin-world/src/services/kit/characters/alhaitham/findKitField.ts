import type { KitEffect } from "#src/models/kit/KitEffect";
import type { KitField } from "#src/models/kit/KitField";

// The field of an id the team holds
export const findKitField = (effects: readonly KitEffect[], id: string): KitField | undefined =>
  effects.find((effect): effect is KitField => effect.kind === "field" && effect.id === id);
