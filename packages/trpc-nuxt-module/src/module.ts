// Nuxt's `nitro` option is declared by its Nitro builder's augmentation, which a module outside a Nuxt app does
// Not load
/// <reference types="@nuxt/nitro-server" />
import type { ModuleOptions } from "#src/models/ModuleOptions";
import type { RuntimePaths } from "#src/models/RuntimePaths";
import type { NuxtModule } from "@nuxt/schema";

import { DEFAULT_ENDPOINT, MODULE_NAME } from "#src/runtime/constants";
import { getEventHandlerTemplate } from "#src/services/getEventHandlerTemplate";
import { getWebSocketHandlerTemplate } from "#src/services/getWebSocketHandlerTemplate";
import { getWebSocketHooksTypeTemplate } from "#src/services/getWebSocketHooksTypeTemplate";
import {
  addImports,
  addServerHandler,
  addServerTemplate,
  addTypeTemplate,
  createResolver,
  defineNuxtModule,
  resolvePath,
} from "@nuxt/kit";

export type { ModuleOptions } from "#src/models/ModuleOptions";

declare module "@nuxt/schema" {
  interface NuxtConfig {
    trpc?: Partial<ModuleOptions>;
  }
}
// The runtime is resolved from this module's own location, so a checkout's app loads the source the module was loaded
// From and a published package loads its dist. Nothing imports the package by its name, whose dist a fresh checkout
// Lacks.
const { resolvePath: resolveRuntimePath } = createResolver(import.meta.url);
// What the app imports from the client runtime without naming it, the way it reaches every other Nuxt composable
const CLIENT_IMPORTS = [
  { from: "./runtime/client/createTRPCNuxtClient", name: "createTRPCNuxtClient" },
  { from: "./runtime/client/getMutationKey", name: "getMutationKey" },
  { from: "./runtime/client/getQueryKey", name: "getQueryKey" },
  { from: "./runtime/client/httpBatchLink", name: "httpBatchLink" },
  { from: "./runtime/client/httpLink", name: "httpLink" },
] as const;
const EVENT_HANDLER_FILENAME = `#${MODULE_NAME}/eventHandler.mjs`;
const WEBSOCKET_HANDLER_FILENAME = `#${MODULE_NAME}/webSocketHandler.mjs`;

const trpcNuxtModule: NuxtModule<ModuleOptions> = defineNuxtModule<ModuleOptions>({
  defaults: { endpoint: DEFAULT_ENDPOINT },
  meta: { compatibility: { nuxt: ">=5.0.0-0" }, configKey: "trpc", name: MODULE_NAME },
  async setup({ createContext, endpoint, router, webSocket }, nuxt) {
    // Resolved here, through the app's aliases, since the generated handlers are bundled by Nitro, which knows none
    const resolvedRouter = { ...router, from: await resolvePath(router.from) };
    const resolvedCreateContext = createContext && { ...createContext, from: await resolvePath(createContext.from) };
    const runtime: RuntimePaths = {
      constants: await resolveRuntimePath("./runtime/constants"),
      createTRPCEventHandler: await resolveRuntimePath("./runtime/server/createTRPCEventHandler"),
      createTRPCWebSocketHandler: await resolveRuntimePath("./runtime/server/createTRPCWebSocketHandler"),
      TRPCWebSocketConnection: await resolveRuntimePath("./runtime/server/models/TRPCWebSocketConnection"),
    };
    // Nitro routes on the whole path, its base url included, and tRPC reads the procedure off whatever follows the
    // Endpoint in it, so the handler's endpoint is the route's own
    const routedEndpoint = `${nuxt.options.app.baseURL.replace(/\/$/u, "")}${endpoint}`;
    addServerTemplate({
      filename: EVENT_HANDLER_FILENAME,
      getContents: () => getEventHandlerTemplate(resolvedRouter, routedEndpoint, runtime, resolvedCreateContext),
    });
    addServerHandler({ handler: EVENT_HANDLER_FILENAME, route: `${endpoint}/**` });

    if (webSocket) {
      nuxt.options.nitro.features = { ...nuxt.options.nitro.features, websocket: true };
      addServerTemplate({
        filename: WEBSOCKET_HANDLER_FILENAME,
        getContents: () => getWebSocketHandlerTemplate(resolvedRouter, webSocket, runtime, resolvedCreateContext),
      });
      addServerHandler({ handler: WEBSOCKET_HANDLER_FILENAME, lazy: true, route: webSocket.endpoint });
      // Server routes are typechecked in the app's context too, so the hooks are declared in both
      addTypeTemplate(
        {
          filename: `types/${MODULE_NAME}.d.ts`,
          getContents: () =>
            getWebSocketHooksTypeTemplate(
              { ...resolvedRouter, from: resolvedRouter.from.replace(/\.[cm]?ts$/u, "") },
              runtime,
            ),
        },
        { nitro: true, nuxt: true },
      );
    }

    addImports(
      await Promise.all(CLIENT_IMPORTS.map(async ({ from, name }) => ({ from: await resolveRuntimePath(from), name }))),
    );
  },
});

export default trpcNuxtModule;
