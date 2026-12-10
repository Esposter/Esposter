import type { UserConfig } from "tsdown";

import { getTsdownConfigurationVue } from "@esposter/configuration";
import { mergeConfig } from "tsdown";

// The stylesheets another package's `<style src>` names. The rest are read from this package's own source by its own
// Components, which compile them into each component's stylesheet, so they are neither copied nor exported
const SHARED_STYLE_NAMES = ["creamPill", "creamPillButton", "ringButton", "rowTint", "shopScreen"];
// `constants` is the interface's pure constants, which the scripts read without its components.
// `dialogueChoiceIcon` is the dialogue choice's mark, which the scripts read the same way.
// `save` is the save's own entry, which the app's server loads for the wish counters' kinds without its components.
// The stylesheets a Component shares with a package built on this one are copied beside the build.
// Each is therefore exported under its own name.
// The server build goes beside the client's `dist` (the root arm below), the components compiled for string rendering,
// so plain Node renders them with no Vapor import. Only the root entry has one: the pure entries load under Node already.
const SERVER_DIRECTORY = "dist/server";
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
      // oxlint-disable-next-line sorting/sort-objects -- runtime: the source arm must resolve before the default
      ".": {
        ...(isPublish ? {} : { source: "./src/index.ts" }),
        node: `./${SERVER_DIRECTORY}/index.js`,
        default: "./dist/index.js",
      },
    }),
  },
});
// The server build is the root entry compiled for string rendering. It writes its own declarations beside it, since a
// `node` arm's types resolve from the file beside it, and no `exports` map, which the client build owns. The publish
// gates check the manifest once, in the client build, so a second run would only repeat the first
const serverConfiguration: UserConfig = mergeConfig(getTsdownConfigurationVue({ ssr: true }), {
  attw: false,
  exports: false,
  outDir: SERVER_DIRECTORY,
  publint: false,
});

export default [clientConfiguration, serverConfiguration];
