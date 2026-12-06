import type { OrderedValueSet } from "@esposter/shared";

// The order the sections render in: the scrollspy pairs each section with the next one to decide where it ends, and
// The sidebar lists them the same way
export const UserSettingsPageSection = {
  Profile: "profile",
  LinkedAccounts: "linked-accounts",
  Sessions: "sessions",
  ApiKeys: "api-keys",
  DataExport: "data-export",
  DeleteAccount: "delete-account",
} as const satisfies OrderedValueSet;
export type UserSettingsPageSection = (typeof UserSettingsPageSection)[keyof typeof UserSettingsPageSection];
export const UserSettingsPageSections = Object.values(UserSettingsPageSection);
