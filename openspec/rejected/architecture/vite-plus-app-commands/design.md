# Vite+ App Commands

Use Vite+'s built-in dev and build commands to run the Nuxt app.

## Why not

Nuxt assembles the app's module graph, dev server, and Nitro output. Vite+'s built-ins operate on a Vite project and the dev command points Nuxt users to their framework script. Routing through a command that delegates to Nuxt would add an entry point for the same build. The app's existing scripts call Nuxt directly. [Vite+ dev guide](https://viteplus.dev/guide/dev) · [Nuxt integration request](https://github.com/voidzero-dev/vite-plus/issues/1506)
