import type { VizeUnpluginOptions } from "@vizejs/unplugin";
import type { UserConfig } from "tsdown";

import { autoImportDeclarationsPlugin } from "#src/services/autoImportDeclarationsPlugin";
import { IGNORED_VUE_AUTO_IMPORTS, STYLESHEET_REQUEST_REGEX, VUE_AUTO_IMPORTS } from "#src/services/constants";
import { getTsdownConfiguration } from "#src/services/getTsdownConfiguration";
import { mergeStylesheetsPlugin } from "#src/services/mergeStylesheetsPlugin";
import { readPackageManifest } from "#src/services/readPackageManifest";
import Vize from "@vizejs/unplugin/rolldown";
import { mergeConfig } from "tsdown";
import AutoImport from "unplugin-auto-import/rolldown";

// The packages that ship `.vue` files build through tsdown like every other: Vize compiles the components, and
// `tsrs` generates the declarations with the content mapper the package's tsconfig names, so a `.vue` file is typed by
// The same pair that checks it. `vizeOptions` reaches the compiler, for a package whose templates hold elements a
// Renderer rather than Vue resolves, such as TresJS's `TresMesh`, which it names in `customElements`. Reaching rolldown
// Through vite would do the same two jobs behind a second build path, free to drift from this one.
//
// The program is the tsconfig's, and that is why this build alone names one: the package's `tsconfig.build.json` adds
// `tsconfig.build.base.json`'s excludes, so the tests stay out of the program, and `auto-imports.d.ts`, an ambient file
// No entrypoint imports, is in it through the tsconfig's own `include`. `runExternalCode` lets `tsrs` run the mapper.
// A private package keeps the base's `dts: false`, for the reason the base gives: nothing types against its `dist`.
export const getTsdownConfigurationVue = (vizeOptions: VizeUnpluginOptions = {}): UserConfig =>
  mergeConfig(getTsdownConfiguration(), {
    ...(readPackageManifest().private
      ? {}
      : { dts: { generator: "tsrs", tsconfig: "tsconfig.build.json", tsrs: { runExternalCode: true } } }),
    // The package's stylesheets are merged into its one `style.css`, which a page imports once, and no module imports a
    // Stylesheet: Node loads this package's `dist` too, in the scripts and benchmarks that read its data, and cannot
    // Load a `.css` file. Splitting is off, since tsdown's manifest writer lists `./style.css` only for the
    // Unsplit file. `mergeStylesheetsPlugin` then puts that file's rules in module-id order, which tsdown's own join
    // Does not
    css: { splitting: false },
    // A stylesheet is compiled into this package's own CSS, a sibling package's that a style block's `src` names
    // Included. Left external, the built JS would import a `.css` file that Node cannot load in a script
    deps: { alwaysBundle: [STYLESHEET_REQUEST_REGEX] },
    plugins: [
      AutoImport({ dts: false, ignore: [...IGNORED_VUE_AUTO_IMPORTS], imports: [...VUE_AUTO_IMPORTS] }),
      autoImportDeclarationsPlugin(VUE_AUTO_IMPORTS, IGNORED_VUE_AUTO_IMPORTS),
      Vize({ ...vizeOptions, isProduction: true }),
      mergeStylesheetsPlugin(),
    ],
  });
