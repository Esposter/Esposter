import type { ExportReference } from "#src/models/ExportReference";
import type { RuntimePaths } from "#src/models/RuntimePaths";

import { getImportStatement } from "#src/services/getImportStatement";

export const getEventHandlerTemplate = (
  router: ExportReference,
  endpoint: string,
  runtime: RuntimePaths,
  createContext?: ExportReference,
): string =>
  [
    `import { createTRPCEventHandler } from ${JSON.stringify(runtime.createTRPCEventHandler)};`,
    getImportStatement(router, "router"),
    ...(createContext ? [getImportStatement(createContext, "createContext")] : []),
    `export default createTRPCEventHandler({ ${createContext ? "createContext, " : ""}endpoint: ${JSON.stringify(endpoint)}, router });`,
  ].join("\n");
