// The sign-in providers the server configures and the login screen offers, the one list both read
export const SocialProvider = { Facebook: "facebook", Github: "github", Google: "google" } as const;
export type SocialProvider = (typeof SocialProvider)[keyof typeof SocialProvider];
// The order the login screen shows its buttons in
export const SocialProviders = [SocialProvider.Google, SocialProvider.Github, SocialProvider.Facebook] as const;
