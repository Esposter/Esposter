import type { NuxtConfig } from "nuxt/schema";

import { BUILD_ASSETS_DIRECTORY, DEFAULT_UI_STYLE, ENGINE_ASSETS_DIRECTORY } from "#configuration/constants";
import { UiPaletteMap } from "#configuration/UiPaletteMap";
import { PWA_PUBLIC_FOLDER_PATH } from "#shared/services/app/constants";
import { ThemeMode } from "#src/models/ui/ThemeMode";
import { UiToken } from "#src/models/ui/UiToken";
import { fileURLToPath } from "node:url";

import { SITE_DESCRIPTION, SITE_NAME } from "../../../packages/shared/src/services/app/constants.ts";

// A manifest holds one colour of each, so an install's splash and title bar take the default style's light palette: the
// Page's ground behind the splash and the panel the address bar takes, as the theme colour meta tag does (`NuxtSEO`)
const manifestPalette = UiPaletteMap[DEFAULT_UI_STYLE][ThemeMode.Light];

export const pwa: NonNullable<NuxtConfig["pwa"]> = {
  // The service worker is TypeScript in `service-worker/`, built by the module with its precache list injected. A 3D
  // Engine loads its files by URL when it opens, so they are left out of the list (`vite.ts` names them there)
  buildSW: {
    globIgnores: [`${BUILD_ASSETS_DIRECTORY}/${ENGINE_ASSETS_DIRECTORY}/**`],
    // The worker bundles the shared clock and the permission bitfield, whose BigInt literals Vite PWA's classic default
    // Target (chrome56, safari11, firefox60) cannot hold, so ES2020 is the lowest target for it
    swSrc: fileURLToPath(new URL("../service-worker/sw.ts", import.meta.url)),
    target: "es2020",
  },
  manifest: {
    background_color: manifestPalette[UiToken.Background],
    description: SITE_DESCRIPTION,
    icons: [
      // The artwork is unpadded and transparent, which is how the "any" purpose wants it
      { purpose: "any", sizes: "192x192", src: `${PWA_PUBLIC_FOLDER_PATH}/manifest-icon-192.png`, type: "image/png" },
      // A maskable icon is drawn on a solid fill with the mark inside the 80% safe zone, so no mask can crop it
      {
        purpose: "maskable",
        sizes: "192x192",
        src: `${PWA_PUBLIC_FOLDER_PATH}/manifest-icon-192.maskable.png`,
        type: "image/png",
      },
      { purpose: "any", sizes: "512x512", src: `${PWA_PUBLIC_FOLDER_PATH}/manifest-icon-512.png`, type: "image/png" },
      {
        purpose: "maskable",
        sizes: "512x512",
        src: `${PWA_PUBLIC_FOLDER_PATH}/manifest-icon-512.maskable.png`,
        type: "image/png",
      },
    ],
    id: "/",
    name: SITE_NAME,
    short_name: SITE_NAME,
    theme_color: manifestPalette[UiToken.Panel],
  },
  // Checks for a new worker hourly, so a tab left open for days is offered the update rather than only one on
  // Navigation
  periodicSyncForUpdates: 3600,
  // A new worker waits until the reader takes the update, since a reload mid-call or mid-message would lose it. The
  // Update toast in `ToastStack` is that choice
  registerType: "prompt",
  strategies: "buildSW",
  // A file past the 2 MiB precache limit is left out of the list with a warning, and the page fetches it when it needs
  // It, since the default fails the build on the one large chunk. The engine moved this option to the root of the
  // Plugin options, so `buildSW` does not take it
  throwMaximumFileSizeToCacheInBytes: false,
};
