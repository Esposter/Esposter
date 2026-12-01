import { createHandlerBoundToURL, precacheAndRoute } from "@vite-pwa/workbox-swkit/precaching";
import { NavigationRoute, registerRoute } from "@vite-pwa/workbox-swkit/routing";
import { navigationDenylist } from "virtual:unplugin-pwa-nuxt/navigation-denylist";

declare let self: { __WB_MANIFEST: { revision: null | string; url: string }[] } & ServiceWorkerGlobalScope;
// oxlint-disable-next-line no-underscore-dangle -- runtime: the build injects this name, and workbox reads it by it
precacheAndRoute([...self.__WB_MANIFEST, { revision: null, url: "/" }]);
registerRoute(new NavigationRoute(createHandlerBoundToURL("/"), { denylist: navigationDenylist }));
