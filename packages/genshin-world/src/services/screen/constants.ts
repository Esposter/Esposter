import type { ScreenBehaviour } from "#src/models/screen/ScreenBehaviour";

import { ScreenKind } from "#src/models/screen/ScreenKind";
import { InputAction } from "genshin-engine";

// A menu over the world in single-player, as the game's every menu is: the simulation and the clock held, the HUD
// Hidden and the cursor shown, while the music plays on and the world keeps drawing
export const MENU_SCREEN_BEHAVIOUR: Readonly<ScreenBehaviour> = {
  isHeld: true,
  isHudHidden: true,
  isPointerReleased: true,
};
// The screens an NPC or a world object opens (the cooking pot, the crafting bench, the expedition board, the fishing
// Point, the forge, the duel board): held like a menu, their header their own component's, so they have no Paimon menu
// Entry, no menu slot and no placeholder title
const NPC_SCREEN_KINDS = [
  ScreenKind.Cooking,
  ScreenKind.Crafting,
  ScreenKind.Expedition,
  ScreenKind.Fishing,
  ScreenKind.Forge,
  ScreenKind.GcgDuel,
] as const;
// The screens with no title of their own in the Paimon menu: the world, the Paimon menu, a talk, the game over, a
// Weapon's page, which the weapon's name titles, and the screens an NPC or a world object opens
export const UNTITLED_SCREEN_KINDS = [
  ScreenKind.Dialogue,
  ScreenKind.GameOver,
  ScreenKind.PaimonMenu,
  ScreenKind.Weapon,
  ScreenKind.World,
  ...NPC_SCREEN_KINDS,
] as const;
// What closes any screen to the one under it, beside its own shortcut: Escape and a pad's Start, which open the Paimon
// Menu from the world, and a pad's cancel
export const CLOSING_INPUT_ACTIONS: readonly InputAction[] = [InputAction.Cancel, InputAction.OpenPaimonMenu];
