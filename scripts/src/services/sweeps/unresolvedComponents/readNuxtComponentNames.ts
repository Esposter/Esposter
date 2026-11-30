import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const NUXT_COMPONENTS_PATH = "apps/web/.nuxt/components.d.ts";
const EXPORT_REGEX = /^export const (?<name>\w+):/gmu;

// The names Nuxt registers as global components, read from the registry its build writes. A missing registry throws
// Rather than reading as an empty one, since an empty registry would report every tag in the app
export const readNuxtComponentNames = (): Set<string> => {
  const text = readFileSync(resolve(REPOSITORY_ROOT, NUXT_COMPONENTS_PATH), "utf8");
  return new Set(Array.from(text.matchAll(EXPORT_REGEX), (match) => match.groups?.name ?? ""));
};
