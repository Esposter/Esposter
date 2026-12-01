export const UserSettingsType = {
  Account: "My Account",
  Appearance: "Appearance",
  Keybinds: "Keybinds",
  Notifications: "Notifications",
  Voice: "Voice & Video",
} as const;
export type UserSettingsType = (typeof UserSettingsType)[keyof typeof UserSettingsType];
// The settings nav order
export const UserSettingsTypes = [
  UserSettingsType.Account,
  UserSettingsType.Appearance,
  UserSettingsType.Voice,
  UserSettingsType.Notifications,
  UserSettingsType.Keybinds,
];
