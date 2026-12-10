import type { UserConfig } from "tsdown";

import { getTsdownConfigurationVue } from "@esposter/configuration";
import { mergeConfig } from "tsdown";

// Where the server build goes, inside `dist` so the client build's clean leaves it alone. Its components are compiled
// for string rendering, the form `vue/server-renderer` writes, so plain Node renders them with no Vapor import. A
// Node resolver takes it through the `node` export condition, and a bundler's client build never does
const SERVER_DIRECTORY = "dist/server";
const clientConfiguration: UserConfig = mergeConfig(getTsdownConfigurationVue({ vapor: true }), {
  exports: {
    customExports: (exports, { isPublish }) => ({
      ...exports,
      // A condition map resolves in its key order, so the source arm comes first, as devExports writes it, and the node
      // arm before the default
      // oxlint-disable-next-line sorting/sort-objects -- runtime: the source arm must resolve before the default
      ".": {
        ...(isPublish ? {} : { source: "./src/index.ts" }),
        node: `./${SERVER_DIRECTORY}/index.js`,
        default: "./dist/index.js",
      },
    }),
  },
});
// The server build is the same entry compiled for string rendering. It writes its own declarations beside it, since a
// `node` arm's types resolve from the file beside it, and no `exports` map, which the client build owns. The publish
// gates check the manifest once, in the client build, so a second run would only repeat the first
const serverConfiguration: UserConfig = mergeConfig(getTsdownConfigurationVue({ ssr: true }), {
  attw: false,
  exports: false,
  outDir: SERVER_DIRECTORY,
  publint: false,
});

export default [clientConfiguration, serverConfiguration];
