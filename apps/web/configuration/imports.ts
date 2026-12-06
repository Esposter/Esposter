import type { NuxtConfig } from "nuxt/schema";

export const imports: NonNullable<NuxtConfig["imports"]> = { dirs: ["composables/**"] };
