export const AccountSettingsSection = { LinkedAccounts: "Linked Accounts", Profile: "Profile" } as const;
export type AccountSettingsSection = (typeof AccountSettingsSection)[keyof typeof AccountSettingsSection];
// The order the sections render in
export const AccountSettingsSections = [AccountSettingsSection.Profile, AccountSettingsSection.LinkedAccounts];
