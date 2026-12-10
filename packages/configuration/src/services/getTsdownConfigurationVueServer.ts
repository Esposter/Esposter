import type { Plugin } from "rolldown";
import type { UserConfig } from "tsdown";

import { SERVER_BUILD_DIRECTORY, STYLESHEET_BUNDLE_NAME } from "#src/services/constants";
import { getTsdownConfigurationVue } from "#src/services/getTsdownConfigurationVue";
import { mergeConfig } from "tsdown";

// The server build's components render to strings and no module it emits imports a stylesheet, so the `style.css`
// tsdown writes beside them is read by nothing. Dropped after every other plugin has written the bundle
const omitStylesheetsPlugin = (): Plugin => ({
  generateBundle: {
    handler(_outputOptions, bundle) {
      delete bundle[STYLESHEET_BUNDLE_NAME];
    },
    order: "post",
  },
  name: "omit-stylesheets",
});

// The server build of a package whose root entry renders its components to strings, compiled beside the client's
// `dist`. Its root arm is the `node` condition, so Node renders with no Vapor import and a bundler never takes it. It
// Writes its own declarations beside it, since a `node` arm's types resolve from the file beside it, and no `exports`
// Map, which the client build owns. The publish gates check the manifest once, in the client build
export const getTsdownConfigurationVueServer = (): UserConfig =>
  mergeConfig(getTsdownConfigurationVue({ ssr: true }), {
    attw: false,
    exports: false,
    outDir: SERVER_BUILD_DIRECTORY,
    plugins: [omitStylesheetsPlugin()],
    publint: false,
  });
