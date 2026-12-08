// @TODO: no upstream issue — nitrojs/nitro or nuxt/nuxt: the dev server runs the app in the Workers runtime, where Vue
// Resolves to its `esm-bundler` build as an external. Vite does not transform an external, so the `define` that sets
// Vue's feature flags never reaches it and Vue warns that they are undefined, then enables the Options API. The values
// Are the ones Nuxt's builder defines for the client. Drop this file, and its entry in `nitro.polyfills`, once the dev
// Server defines the flags for Vue under the Workers runtime. `vite.ssr.noExternal` for Vue is not enough instead:
// The dev server then answers 500, since Nuxt's own app entry reads the flag as a global
Object.assign(globalThis, {
  __VUE_OPTIONS_API__: false,
  __VUE_PROD_DEVTOOLS__: false,
  __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: false,
});
