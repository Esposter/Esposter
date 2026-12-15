import type { NuxtConfig } from "nuxt/schema";

import {
  CLOUDFLARE_INSIGHTS_BEACON_URL,
  CLOUDFLARE_INSIGHTS_URL,
  NUXT_IMAGE_ERROR_HANDLER,
  REALTIME_ASSETS_URL,
} from "#configuration/constants";
import { getHostedAssetOrigin } from "#configuration/getHostedAssetOrigin";
import { MAX_REQUEST_SIZE } from "#shared/services/app/constants";
import { BASE_URL } from "#src/services/desmos/constants";
import { createHash } from "node:crypto";

import { CLOUDFLARE_ACCOUNT_ID } from "../../../packages/db-schema/src/services/cloudflare/constants.ts";
import { IMAGE_STUDIO_ORIGIN } from "../../../packages/db-schema/src/services/storage/HuggingFaceRepository.ts";

// R2's S3 endpoint for the account: a private object's presigned URL names it, so the browser's PUTs and GETs go there
export const R2_ENDPOINT = `https://${CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com`;
// The origin the game's engines load every hosted object from, in this environment
const HOSTED_ASSET_ORIGIN = getHostedAssetOrigin();
// Where the image studio's model comes from: its repository's host, and the storage host that host redirects each large
// File to, since a fetch is checked against the policy at every hop. Its CDN is a regional subdomain
const IMAGE_STUDIO_ORIGINS = [new URL(IMAGE_STUDIO_ORIGIN).origin, "https://*.cdn.hf.co"];

export const security: NonNullable<NuxtConfig["security"]> = {
  headers: {
    contentSecurityPolicy: {
      // Setting a fetch directive replaces its `default-src` fallback, so `'self'` is listed here for the app's
      // Own tRPC and Nitro routes
      "connect-src": [
        "'self'",
        // The Gem's glTF carries its buffers as base64 data URIs, which three.js fetches the same way it fetches a URL
        "data:",
        // Three.js GLTFLoader: embedded texture sources become blob URLs before they are fetched
        "blob:",
        // R2: the presigned PUTs of an upload and the presigned GETs of a private object, on the account's S3 endpoint
        R2_ENDPOINT,
        // The public assets host, which serves a public bucket's objects and the game data the world fetches
        process.env.PUBLIC_ASSETS_BASE_URL,
        // The hosted bucket's custom domain, which serves the hosted objects to the game's loaders
        HOSTED_ASSET_ORIGIN,
        // The image studio's model, one copy in a Hugging Face repository for every environment
        ...IMAGE_STUDIO_ORIGINS,
        // RealtimeKit: its REST and signalling API, and the virtual background's models at its asset host
        "https://*.realtime.cloudflare.com",
        "wss://*.realtime.cloudflare.com",
        // Cloudflare Web Analytics: the beacon the edge injects reports to it
        CLOUDFLARE_INSIGHTS_URL,
        // An unset env var, as in CI, leaves its host out: the security module refuses an undefined source
      ].filter((source) => source !== undefined),
      // No page frames the app: its own frames are `srcdoc` documents, which no response header governs
      "frame-ancestors": ["'none'"],
      // Members embed images from anywhere on the web, in a message or a resource's page or email, and no allowlist
      // Can enumerate it. One policy for every route: the app navigates on the client, so the document a session
      // Landed on carries its policy to every page it opens after
      "img-src": ["'self'", "data:", "blob:", "https:"],
      // Audio and video messages play from R2, and an uploaded file's preview plays from its `blob:` URL
      "media-src": ["'self'", R2_ENDPOINT, process.env.PUBLIC_ASSETS_BASE_URL, HOSTED_ASSET_ORIGIN, "blob:"].filter(
        (source) => source !== undefined,
      ),
      // A game's font is a hosted object its engine loads as a `FontFace`, which fetches it across origins
      "font-src": ["'self'", HOSTED_ASSET_ORIGIN],
      // Desmos
      "script-src": ["'unsafe-eval'"],
      // An event handler attribute runs only when its hash is listed under 'unsafe-hashes', and the one handler allowed
      // Is `NuxtImg`'s error marker, so every other inline handler stays blocked
      "script-src-attr": [
        "'unsafe-hashes'",
        `'sha256-${createHash("sha256").update(NUXT_IMAGE_ERROR_HANDLER).digest("base64")}'`,
      ],
      "script-src-elem": [
        // Nuxt data hydration, and the inline scripts a published page's sandboxed srcdoc iframe carries, which
        // Inherits this policy and has no nonce of the response to carry
        "'unsafe-inline'",
        // Nuxt vite client
        "'self'",
        // Desmos
        BASE_URL,
        // RealtimeKit's virtual background loads its wasm glue from its assets host
        REALTIME_ASSETS_URL,
        // Cloudflare Web Analytics: the edge injects its beacon into every page the zone serves
        CLOUDFLARE_INSIGHTS_BEACON_URL,
      ],
      "style-src-elem": [
        // The component styles Nuxt inlines into the page
        "'unsafe-inline'",
        // Nuxt
        "'self'",
      ],
      "worker-src": [
        // `pdfjs-dist`
        "'self'",
        // Desmos
        "blob:",
      ],
    },
    // The module denies every powerful feature by default, so each one the app calls is opened here by name
    permissionsPolicy: {
      // The Genshin world's music, the game sounds and the call's media, each a `play()`
      autoplay: ["self"],
      // The call's camera
      camera: ["self"],
      // The sheet's paste
      "clipboard-read": ["self"],
      // Every copy button, the sheet's copy and a resource's link
      "clipboard-write": ["self"],
      "display-capture": ["self"],
      // The call view's stage, which `requestFullscreen`s its own element
      fullscreen: ["self"],
      // The Genshin world's controller input, `navigator.getGamepads`
      gamepad: ["self"],
      microphone: ["self"],
    },
    // The header form of `frame-ancestors`, for a browser that reads only the older one
    xFrameOptions: "DENY",
  },
  // No route takes a larger body, since files travel to R2 by presigned url. Any route that takes one
  // Names its own limit in a route rule
  requestSizeLimiter: { maxRequestSizeInBytes: MAX_REQUEST_SIZE },
  // The module has no XSS validator: its filter rejects ordinary text a message carries, and passes a script once
  // `escapeHtml` is off. Rich text is sanitised at its Zod boundary instead
};
