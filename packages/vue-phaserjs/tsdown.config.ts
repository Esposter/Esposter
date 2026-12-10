import type { UserConfig } from "tsdown";

import { getTsdownConfigurationVue } from "@esposter/configuration";

// @TODO: https://github.com/vuejs/core/pull/16623
// Turn Vapor on here once a released Vue carries it (architecture-vapor-migration task 8.5)
const tsdownConfiguration: UserConfig = getTsdownConfigurationVue();

export default tsdownConfiguration;
