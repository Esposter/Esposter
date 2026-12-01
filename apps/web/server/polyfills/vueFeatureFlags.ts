// @TODO: no upstream issue — vitejs/vite: the dev server's Nitro environment loads Vue's `esm-bundler` build as an
// External, which neither the root `define` nor the optimizer's own reaches, so Vue warns that its feature flags are
// Undefined. The values are the ones Nuxt's builder defines for the client. Drop this file once the flags are replaced
// In an external, and its entry in `nitro.polyfills`
Object.assign(globalThis, {
  __VUE_OPTIONS_API__: false,
  __VUE_PROD_DEVTOOLS__: false,
  __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: false,
});
