import type { NuxtConfig } from "nuxt/schema";

import { VueRenderMode } from "#src/models/ui/VueRenderMode";

// The app-level half of Vapor, and interop only: Nuxt installs Vue's `vaporInteropPlugin` on the client, so a Vapor
// Component mounts inside the virtual-DOM tree and a virtual-DOM component inside a Vapor one. No component compiles as
// Vapor here: the compile switch is the Vize module's `compiler.vapor` in `modules.ts`, held off until the conversion.
// The interop stays on the client, which is Nuxt's choice and needs no marker: a compiled Vapor component renders on
// The server as its SSR form, so it needs no interop there. Code the server runs must not call runtime-vapor's DOM
// Helpers (`template`), which throws `document is not defined`; a component is written as an SFC instead.
// @TODO: https://github.com/vuejs/test-utils/issues/3054 — the app's compile switch in `modules.ts` goes on once a
// Release of @vue/test-utils mounts a Vapor root through `mountSuspended`, which the held-off option cannot do yet
export const vue: NonNullable<NuxtConfig["vue"]> = { vapor: true };
// The render mode the app declares, read by the client bundle's renderer check (`vueRendererCheck.ts`). It stays
// Interop until every component the app ships compiles as Vapor, and then the check holds the bundle to it.
export const VUE_RENDER_MODE: VueRenderMode = VueRenderMode.Interop;
