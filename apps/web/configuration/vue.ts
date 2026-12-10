import type { VueRenderMode } from "#configuration/vueRendererCheck";
import type { NuxtConfig } from "nuxt/schema";

// The app-level half of Vapor, and interop only: Nuxt installs Vue's `vaporInteropPlugin` on the client, so a Vapor
// Component mounts inside the virtual-DOM tree and a virtual-DOM component inside a Vapor one. No component compiles as
// Vapor here: the compile switch is the Vize module's `compiler.vapor` in `modules.ts`, held off until the conversion.
// @TODO: no upstream issue — nuxt/nuxt: the interop plugin is client-only. A Vapor component that runs the runtime on the
// server throws `document is not defined` (runtime-vapor's `parseTemplate`, a vuejs/core file), with the plugin installed
// there too. Until it is fixed, no Vapor component may run on the server; the pilot package satisfies that, since nothing
// in the app imports it.
export const vue: NonNullable<NuxtConfig["vue"]> = { vapor: true };
// The render mode the app declares, read by the client bundle's renderer check (`vueRendererCheck.ts`). It stays
// Interop until every component the app ships compiles as Vapor, and then the check holds the bundle to it.
export const VUE_RENDER_MODE: VueRenderMode = "interop";
