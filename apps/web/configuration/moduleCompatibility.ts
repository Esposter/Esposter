import type { NuxtConfig } from "nuxt/schema";

import { getNuxtVersion } from "nuxt/kit";

// @TODO: no upstream issue — nuxt/nuxt: kit judges a module's Nuxt range with `semver.satisfies`, and normalises only a
// Nightly's version first, so `5.0.0-alpha.0` sorts below `5.0.0` and a module declaring `^5.0.0` is disabled with a
// Warning: `@pinia/nuxt` was, and every store lost its `defineStore` import. A pre-release whose core a range starts at
// Is inside that range here. Drop this once kit lets a pre-release of a range's lower bound satisfy it
export const moduleCompatibilityHooks: NuxtConfig["hooks"] = {
  "kit:compatibility": ({ nuxt: range }, issues) => {
    const [core = "", prerelease] = getNuxtVersion().split("-");
    if (
      prerelease === undefined ||
      !range?.split("||").some((clause) => [`^${core}`, `>=${core}`].includes(clause.trim()))
    )
      return;
    // oxlint-disable-next-line selector-ban/no-restricted-syntax -- runtime: kit reads this array after the hook
    issues.splice(0, issues.length, ...issues.filter(({ name }) => name !== "nuxt"));
  },
};
