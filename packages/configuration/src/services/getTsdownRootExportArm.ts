import { SERVER_BUILD_DIRECTORY } from "#src/services/constants";

// The root entry's arm in a package with a server build. A condition map resolves in its key order, so the source arm
// Comes first, as devExports writes it, then `node`, which only Node takes and so takes the server build
export const getTsdownRootExportArm = (isPublish: boolean): { default: string; node: string; source?: string } => ({
  ...(isPublish ? {} : { source: "./src/index.ts" }),
  node: `./${SERVER_BUILD_DIRECTORY}/index.js`,
  // oxlint-disable-next-line sorting/sort-objects -- runtime: the default must resolve after the node arm
  default: "./dist/index.js",
});
