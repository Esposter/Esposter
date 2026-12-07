import type { ExportReference } from "#src/models/ExportReference";
import type { RuntimePaths } from "#src/models/RuntimePaths";
import type { WebSocketOptions } from "#src/models/WebSocketOptions";

import { getImportStatement } from "#src/services/getImportStatement";

// Nitro's shutdown is its `close` hook, so every open connection is told to reconnect before the server goes. The
// Handler is registered lazily, which is what lets it reach the Nitro app at the top of the module. The hook names are
// Imported from the runtime rather than written into the source, so no string of ours is spliced into generated code
export const getWebSocketHandlerTemplate = (
  router: ExportReference,
  { keepAlive }: WebSocketOptions,
  runtime: RuntimePaths,
  createContext?: ExportReference,
): string =>
  [
    `import { useNitroHooks } from "nitro/app";`,
    `import { defineWebSocketHandler } from "nitro/h3";`,
    `import { WEBSOCKET_CLOSE_HOOK, WEBSOCKET_OPEN_HOOK } from ${JSON.stringify(runtime.constants)};`,
    `import { createTRPCWebSocketHandler } from ${JSON.stringify(runtime.createTRPCWebSocketHandler)};`,
    getImportStatement(router, "router"),
    createContext ? getImportStatement(createContext, "createContext") : "const createContext = () => ({});",
    `const nitroHooks = useNitroHooks();`,
    `const { broadcastReconnectNotification, hooks } = createTRPCWebSocketHandler({`,
    `  createContext,`,
    `  keepAlive: ${JSON.stringify(keepAlive)},`,
    `  onClose: (connection) => nitroHooks.callHook(WEBSOCKET_CLOSE_HOOK, connection),`,
    `  onOpen: (connection) => nitroHooks.callHook(WEBSOCKET_OPEN_HOOK, connection),`,
    `  router,`,
    `});`,
    `nitroHooks.hook("close", broadcastReconnectNotification);`,
    `export default defineWebSocketHandler(hooks);`,
  ].join("\n");
