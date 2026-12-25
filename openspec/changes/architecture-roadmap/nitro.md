# Nitro chunk optimization

Save this as `repro.mjs` in an empty directory, run `pnpm add -D rolldown@1.5.1`, then `node repro.mjs`. Repeat with the candidate release. The fixture uses virtual modules and writes no output files.

```js
import { rolldown } from "rolldown";

const modules = {
  "/entry.js": `import { id } from "/shared.js";
    export const app = [id];
    export const later = () => import("/lazy.js");
    export const load = () => import("/route.js");`,
  "/shared.js": "export const id = Symbol('id');",
  "/lazy.js": "import { id } from '/shared.js'; export const lazy = [id];",
  "/route.js": "export const render = () => import('/server.mjs').then(m => m.load());",
  "/server.mjs": `import { key } from "/node_modules/router/symbols.js";
    console.log(key);
    import { useRoute } from "/node_modules/router/api.js";
    export { useRoute as route };
    export const load = () => import("/layout.js");`,
  "/layout.js": "import { route } from '/server.mjs'; export const layout = () => route();",
  "/node_modules/router/api.js": `import { key } from "/node_modules/router/symbols.js";
    export function useRoute() { return key; }`,
  "/node_modules/router/symbols.js": "export const key = Symbol('route');",
};

const bundle = await rolldown({
  input: "/entry.js",
  preserveEntrySignatures: "allow-extension",
  experimental: { chunkOptimization: { mergeCommonChunks: false, avoidRedundantChunkLoads: true } },
  plugins: [{ name: "fixture", resolveId: (id) => id, load: (id) => modules[id] }],
  onLog(level, log) {
    console.log(level, log.code, log.message);
  },
});
try {
  await bundle.generate({
    format: "es",
    codeSplitting: { groups: [{ test: /node_modules/, name: "_libs/router", entriesAware: true }] },
  });
} finally {
  await bundle.close();
}
```

Both 1.5.1 and 1.6.0 report one `INEFFECTIVE_CHUNK_OPTIMIZATION` cycle through the server entry, router API and symbols. For the control, replace `export { useRoute as route };` with `export function route() { return useRoute(); }`. Neither version warns. The shared and lazy modules give the optimizer a chunk to fold. The route dynamically loads the server entry, whose layout reads the re-export through the entries-aware router group.

In the app the corresponding binding is Vue Router's `useRoute`, re-exported as `useRoute$1` by Nuxt's generated `server.mjs`. The control isolates the edge in a fixed graph. It cannot establish which upstream change produced that graph. Replaying Nitro's captured 1.5.0 input on both 1.5.0 and 1.5.1 was quiet, while both warned on the 1.5.1 input. The deciding check for retiring the exception is the [full app build](tasks.md#build-tooling).
