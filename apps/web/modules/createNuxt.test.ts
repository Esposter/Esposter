import type { Nuxt } from "nuxt/schema";

import { describe } from "vitest";

// The Nuxt a module's setup is handed in a test: its dev flag and its server directory, and nothing else
export const createNuxt = (isDevelopment: boolean, serverDir: string) =>
  ({ options: { dev: isDevelopment, serverDir } }) as unknown as Nuxt;

describe.todo("createNuxt");
