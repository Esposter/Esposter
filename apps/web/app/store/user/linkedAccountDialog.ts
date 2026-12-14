import type { SocialProvider } from "#shared/models/auth/SocialProvider";

export const useUserLinkedAccountDialogStore = defineStore("user/linkedAccountDialog", () => {
  const unlinkingProvider = ref<"" | SocialProvider>("");
  return { unlinkingProvider };
});
