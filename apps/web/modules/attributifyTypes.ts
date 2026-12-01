import { createAttributifyTemplate } from "#configuration/attributifyTypes/createAttributifyTemplate";
import unoConfig from "#uno.config";
import { addTypeTemplate, defineNuxtModule } from "nuxt/kit";
import { createGenerator } from "unocss";

// The attributify names the templates use, declared for the template check at `nuxt prepare` and under `nuxt dev`, the
// Two that write types something reads. Nothing is committed, so the declaration cannot go stale
export default defineNuxtModule({
  meta: { name: "attributify-types" },
  setup: (_options, nuxt) => {
    // oxlint-disable-next-line no-underscore-dangle -- runtime: `_prepare` is Nuxt's own flag for `nuxt prepare`
    if (!nuxt.options._prepare && !nuxt.options.dev) return;
    const { getContents, onWatch } = createAttributifyTemplate(nuxt.options.srcDir, createGenerator(unoConfig));
    nuxt.hook("builder:watch", onWatch);
    addTypeTemplate({ filename: "types/attributify.d.ts", getContents });
  },
});
