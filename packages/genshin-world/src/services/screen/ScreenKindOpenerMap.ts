import { ScreenKind } from "#src/models/screen/ScreenKind";
import { ScreenKindOpener } from "#src/models/screen/ScreenKindOpener";

// The ways in the world itself declares: the screens an interaction with the world or another screen opens, and the
// World itself. The Paimon menu's entries and the shortcuts are declared in their own tables, so a kind they open is
// Never restated here
export const ScreenKindOpenerMap = {
  // Opened from a statue's Worship screen, which the statue's interaction opens
  [ScreenKind.Blessing]: ScreenKindOpener.Interaction,
  [ScreenKind.Cooking]: ScreenKindOpener.Interaction,
  [ScreenKind.Crafting]: ScreenKindOpener.Interaction,
  [ScreenKind.Dialogue]: ScreenKindOpener.Interaction,
  [ScreenKind.Domain]: ScreenKindOpener.Interaction,
  [ScreenKind.Expedition]: ScreenKindOpener.Interaction,
  [ScreenKind.Fishing]: ScreenKindOpener.Interaction,
  [ScreenKind.Forge]: ScreenKindOpener.Interaction,
  // The party falling outside a domain opens it, a world trigger that an interaction's opener covers
  [ScreenKind.GameOver]: ScreenKindOpener.Interaction,
  [ScreenKind.GcgDuel]: ScreenKindOpener.Interaction,
  [ScreenKind.Processing]: ScreenKindOpener.Interaction,
  [ScreenKind.Reputation]: ScreenKindOpener.Interaction,
  [ScreenKind.Shop]: ScreenKindOpener.Interaction,
  [ScreenKind.SpiralAbyss]: ScreenKindOpener.Interaction,
  // Opened from the bag, by a weapon's Details
  [ScreenKind.Weapon]: ScreenKindOpener.Screen,
  [ScreenKind.World]: ScreenKindOpener.World,
  [ScreenKind.Worship]: ScreenKindOpener.Interaction,
} as const satisfies Partial<Record<ScreenKind, ScreenKindOpener>>;
