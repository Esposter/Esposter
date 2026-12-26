import type { NuxtConfig } from "nuxt/schema";

import { VueRenderMode } from "#src/models/ui/VueRenderMode";

// Vize compiles the app's SFCs in modules.ts. Nuxt installs vaporInteropPlugin on the client so
// Classic components can render inside Vapor components and vice versa. The server uses the SFC's
// SSR output and never runs runtime-vapor's DOM helpers.
export const vue: NonNullable<NuxtConfig["vue"]> = { vapor: true };
// The render mode the app declares, read by the client bundle's renderer check (`vueRendererCheck.ts`). It stays
// Interop until every component the app ships compiles as Vapor, and then the check holds the bundle to it.
export const VUE_RENDER_MODE: VueRenderMode = VueRenderMode.Interop;
