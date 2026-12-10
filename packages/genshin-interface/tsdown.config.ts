import type { UserConfig } from "tsdown";

import {
  getTsdownConfigurationVue,
  getTsdownConfigurationVueServer,
  getTsdownRootExportArm,
} from "@esposter/configuration";
import { mergeConfig } from "tsdown";

// The stylesheets another package's `<style src>` names. The rest are read from this package's own source by its own
// Components, which compile them into each component's stylesheet, so they are neither copied nor exported
const SHARED_STYLE_NAMES = ["creamPill", "creamPillButton", "ringButton", "rowTint", "shopScreen"];
// `constants` is the interface's pure constants, which the scripts read without its components.
// `dialogueChoiceIcon` is the dialogue choice's mark, which the scripts read the same way.
// `save` is the save's own entry, which the app's server loads for the wish counters' kinds without its components.
// The stylesheets a Component shares with a package built on this one are copied beside the build.
// Each is therefore exported under its own name.
// Only the root entry has a server build, since the pure entries load under Node already
const clientConfiguration: UserConfig = mergeConfig(getTsdownConfigurationVue({ vapor: true }), {
  copy: SHARED_STYLE_NAMES.map((name) => ({ from: `src/styles/${name}.css`, to: "dist/styles" })),
  entry: {
    constants: "src/services/constants.ts",
    dialogueChoiceIcon: "src/dialogueChoiceIcon.ts",
    getFixtureImageName: "src/services/getFixtureImageName.ts",
    index: "src/index.ts",
    save: "src/save.ts",
  },
  exports: {
    customExports: (exports, { isPublish }) => ({
      ...exports,
      ...Object.fromEntries(
        SHARED_STYLE_NAMES.map((name) => {
          const distStyle = `./dist/styles/${name}.css`;
          // A condition map resolves in its key order, so the source arm comes first, as devExports writes it
          // oxlint-disable-next-line sorting/sort-objects -- runtime: the source arm must resolve before the default
          const devStyle = { source: `./src/styles/${name}.css`, default: distStyle };
          return [`./styles/${name}.css`, isPublish ? distStyle : devStyle];
        }),
      ),
      ".": getTsdownRootExportArm(isPublish),
    }),
  },
});
export default [clientConfiguration, getTsdownConfigurationVueServer()];
