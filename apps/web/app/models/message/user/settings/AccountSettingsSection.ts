import type { OrderedValueSet } from "@esposter/shared";

// The order the sections render in
export const AccountSettingsSection = {
  Profile: "Profile",
  LinkedAccounts: "Linked Accounts",
} as const satisfies OrderedValueSet;
export type AccountSettingsSection = (typeof AccountSettingsSection)[keyof typeof AccountSettingsSection];
export const AccountSettingsSections = Object.values(AccountSettingsSection);
