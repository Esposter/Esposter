import type { OrderedValueSet } from "@esposter/shared";

// The sign-in providers the server configures and the login screen offers, the one list both read, in the order the
// Login screen shows its buttons in
export const SocialProvider = {
  Google: "google",
  Github: "github",
  Facebook: "facebook",
} as const satisfies OrderedValueSet;
export type SocialProvider = (typeof SocialProvider)[keyof typeof SocialProvider];
export const SocialProviders = Object.values(SocialProvider);
