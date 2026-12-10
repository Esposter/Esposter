import type { UserConfig } from "tsdown";

import { getTsdownConfigurationVue } from "@esposter/configuration";

// @TODO: https://github.com/vuejs/core/issues/14381 — browser only: a server build behind a `node` export condition, once Vapor renders on a server
const tsdownConfiguration: UserConfig = getTsdownConfigurationVue({ vapor: true });

export default tsdownConfiguration;
