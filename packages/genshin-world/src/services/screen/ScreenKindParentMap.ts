import { ScreenKind } from "#src/models/screen/ScreenKind";

// The screen each kind opened from another screen closes back to. A kind not listed closes to the world
export const ScreenKindParentMap: Readonly<Partial<Record<ScreenKind, ScreenKind>>> = {
  [ScreenKind.Weapon]: ScreenKind.Inventory,
};
