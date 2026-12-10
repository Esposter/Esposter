import type { UserConfig } from "tsdown";

import { getTsdownConfigurationVue } from "@esposter/configuration";

const tsdownConfiguration: UserConfig = getTsdownConfigurationVue({ vapor: true });

export default tsdownConfiguration;
