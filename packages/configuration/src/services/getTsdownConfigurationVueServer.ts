import type { UserConfig } from "tsdown";

import { SERVER_BUILD_DIRECTORY } from "#src/services/constants";
import { getTsdownConfigurationVue } from "#src/services/getTsdownConfigurationVue";
import { mergeConfig } from "tsdown";

// The server build of a package whose root entry renders its components to strings, compiled beside the client's
// `dist`. Its root arm is the `node` condition, so Node renders with no Vapor import and a bundler never takes it. It
// Writes its own declarations beside it, since a `node` arm's types resolve from the file beside it, and no `exports`
// Map, which the client build owns. The publish gates check the manifest once, in the client build
export const getTsdownConfigurationVueServer = (): UserConfig =>
  mergeConfig(getTsdownConfigurationVue({ ssr: true }), {
    attw: false,
    exports: false,
    outDir: SERVER_BUILD_DIRECTORY,
    publint: false,
  });
