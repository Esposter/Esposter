import type { UserConfig } from "tsdown";

import {
  getTsdownConfigurationVue,
  getTsdownConfigurationVueServer,
  getTsdownRootExportArm,
} from "@esposter/configuration";
import { mergeConfig } from "tsdown";

const clientConfiguration: UserConfig = mergeConfig(getTsdownConfigurationVue({ vapor: true }), {
  exports: { customExports: (exports, { isPublish }) => ({ ...exports, ".": getTsdownRootExportArm(isPublish) }) },
});
export default [clientConfiguration, getTsdownConfigurationVueServer()];
