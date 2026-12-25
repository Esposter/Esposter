import { aiReady } from "#configuration/aiReady";
import { app } from "#configuration/app";
import { build } from "#configuration/build";
import { compatibilityDate } from "#configuration/compatibilityDate";
import { css } from "#configuration/css";
import { devtools } from "#configuration/devtools";
import { experimental } from "#configuration/experimental";
import { features } from "#configuration/features";
import { fonts } from "#configuration/fonts";
import { ignore } from "#configuration/ignore";
import { image } from "#configuration/image";
import { imports } from "#configuration/imports";
import { modules } from "#configuration/modules";
import { nitro } from "#configuration/nitro";
import { ogImage } from "#configuration/ogImage";
import { pwa } from "#configuration/pwa";
import { robots } from "#configuration/robots";
import { router } from "#configuration/router";
import { routeRules } from "#configuration/routeRules";
import { runtimeConfig } from "#configuration/runtimeConfig";
import { security } from "#configuration/security";
import { site } from "#configuration/site";
import { skewProtection } from "#configuration/skewProtection";
import { typescript, typescriptHooks } from "#configuration/typescript";
import { vite, viteHooks } from "#configuration/vite";
import { vue } from "#configuration/vue";

export default defineNuxtConfig({
  // Nuxt activates islands in dev even without a server component. Its transform writes to Vize's read-only options.
  $development: { experimental: { componentIslands: false } },
  aiReady,
  app,
  build,
  compatibilityDate,
  css,
  devtools,
  experimental,
  features,
  fonts,
  hooks: { ...typescriptHooks, ...viteHooks },
  ignore,
  image,
  imports,
  modules,
  nitro,
  ogImage,
  pwa,
  robots,
  router,
  routeRules,
  runtimeConfig,
  security,
  site,
  skewProtection,
  typescript,
  vite,
  vue,
});
