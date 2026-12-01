export const UserSettingsPageSection = {
  ApiKeys: "api-keys",
  DataExport: "data-export",
  DeleteAccount: "delete-account",
  LinkedAccounts: "linked-accounts",
  Profile: "profile",
  Sessions: "sessions",
} as const;
export type UserSettingsPageSection = (typeof UserSettingsPageSection)[keyof typeof UserSettingsPageSection];
// The order the sections render in: the scrollspy pairs each section with the next one to decide where it ends, and
// The sidebar lists them the same way
export const UserSettingsPageSections = [
  UserSettingsPageSection.Profile,
  UserSettingsPageSection.LinkedAccounts,
  UserSettingsPageSection.Sessions,
  UserSettingsPageSection.ApiKeys,
  UserSettingsPageSection.DataExport,
  UserSettingsPageSection.DeleteAccount,
];
