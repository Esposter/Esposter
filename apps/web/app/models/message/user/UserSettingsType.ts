import type { OrderedValueSet } from "@esposter/shared";

// The settings nav order
export const UserSettingsType = {
  Account: "My Account",
  Appearance: "Appearance",
  Voice: "Voice & Video",
  Notifications: "Notifications",
  Keybinds: "Keybinds",
} as const satisfies OrderedValueSet;
export type UserSettingsType = (typeof UserSettingsType)[keyof typeof UserSettingsType];
export const UserSettingsTypes = Object.values(UserSettingsType);
