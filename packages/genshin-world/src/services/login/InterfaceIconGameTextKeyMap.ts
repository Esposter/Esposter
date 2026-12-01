import { InterfaceIcon } from "genshin-interface";
import { GameTextKey } from "genshin-text";

// What each of the login's round buttons does, in the game's own words, which a screen reader says in place of its
// Glyph
export const InterfaceIconGameTextKeyMap = {
  [InterfaceIcon.Exit]: GameTextKey.LoginLogOut,
  [InterfaceIcon.Notice]: GameTextKey.Notices,
  [InterfaceIcon.Power]: GameTextKey.QuitGame,
  [InterfaceIcon.Repair]: GameTextKey.LoginRepair,
  [InterfaceIcon.Settings]: GameTextKey.Settings,
} as const satisfies Record<InterfaceIcon, GameTextKey>;
