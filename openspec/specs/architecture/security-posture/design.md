# Security Posture

The app's runtime hardening is [`nuxt-security-module`](../../nuxt-security-module/README.md) and is registered in `configuration/modules.ts`. It appears only in the production branch of that list: the Vitest branch is an allowlist of the modules a unit test actually exercises, and security headers are something no test asserts, so including the module would only slow config resolution. The source lists in `configuration/security.ts` are the one part a unit test reaches, through `configuration/security.test.ts`; the headers a running server sends are not.

This page covers the **app**. The deployed estate's posture — network exposure, credentials, key handling — is owned by the [cost and security posture](../../infra/cost-and-security-posture/design.md).

## How it works

```mermaid
flowchart TD
  modules["configuration/modules.ts — production branch only"] -->|"registers nuxt-security-module"| module["nuxt-security-module"]
  config["configuration/security.ts"] -->|"headers, requestSizeLimiter"| module
  module -->|"Content-Security-Policy and Permissions-Policy"| response["every response"]
  module -->|"rejects an oversized body before the handler, or as a handler reads it"| upload["request size limit"]
  response --> browser["browser enforces the policy"]
  module -->|"integrity hash on every script"| browser
  experimental["configuration/experimental.ts"] -->|"entryImportMap false"| names["a chunk's name changes with its bytes"]
  names --> browser
  assetRule["buildFileRule (configuration/routeRules.ts)"] -->|"Cross-Origin-Embedder-Policy on the build's static files"| worker["a dedicated worker's script"]
  assetHook["server/plugins/nuxtAssets.ts"] -->|"the same policy on a response the Worker writes under /_nuxt/"| worker
  worker --> browser
  config -.->|"rateLimiter false"| rate["app's own rate limiting"]
  config -.->|"no XSS validator in the module"| xss["rich text sanitised at its Zod boundary"]
```

### Content Security Policy

`img-src` is `'self'`, `data:`, `blob:` and `https:` — any image served over HTTPS, as [the image policy](#the-image-policy) below sets out. `script-src` carries `'unsafe-eval'`, which Desmos requires to evaluate the expressions it is given; the separate `script-src-elem` and `style-src-elem` lists enumerate the third-party origins actually loaded (Desmos and MediaPipe's track processors) with a comment naming the dependency behind each entry, so an entry whose dependency is removed is obvious. No font origin is listed: `@nuxt/fonts` fetches each family's stylesheet on the server, at build and in dev, and serves the files as build assets from the app's own `/_nuxt/fonts`, so the browser never contacts the font host. `worker-src` allows `'self'` for the PDF viewer's worker and `blob:` for the one Desmos constructs at runtime.

`script-src-attr` stays `'none'` for every inline handler but one: `@nuxt/image's` `NuxtImg` server-renders `onerror="this.setAttribute('data-error', 1)"` on each image, which the browser blocked as a violation on every image of a page. The config lists `'unsafe-hashes'` and the `sha256` of that exact string, so no other inline handler runs, and its test reads the module's components for the string, so an upgrade that rewords it fails the test rather than the page (`apps/web/configuration/security.ts`, `apps/web/configuration/security.test.ts`). The module drops a default `'none'` when a source is added beside it, since a browser ignores `'none'` with other sources and warns (`packages/nuxt-security-module/src/services/mergeModuleOptions.ts`). Upstream has an open issue and an open pull request for a handler a policy can allow (nuxt/image#1011, #1884); the hash goes when a release ships it.

`connect-src` and `media-src` are written in the security config as well, since `default-src 'self'` would otherwise cover them: `connect-src` names `blob:` for Three.js GLTFLoader's embedded textures, the R2 endpoint that presigned URLs point at, the public assets host, and RealtimeKit's REST, signalling and socket origins; `media-src` names the R2 endpoint, the public assets host and `blob:`. Each entry carries its reason beside it in `configuration/security.ts`, and `configuration/security.test.ts` pins them.

### Embedder policy

The module sends `Cross-Origin-Embedder-Policy` on rendered pages, with the value its [defaults review](../../nuxt-security-module/defaults-review/design.md) records for each environment. A page under an embedder policy can start a dedicated worker only when the worker's script sends one as well, so without it every `?worker` import fails in production and nowhere else. The build's static files carry the same policy from `buildFileRule` in `configuration/routeRules.ts`, which Nitro writes into the Cloudflare `_headers` file. The request hook this paragraph used to name never ran for these scripts: the Worker's assets binding serves `/_nuxt/` directly, without `run_worker_first`, so a request never reaches Nitro's request hook. A response the Worker writes under `/_nuxt/`, such as a missing file's 404, takes the policy and the module's security headers from the response hook in `server/plugins/nuxtAssets.ts`, since `_headers` never reaches it. The hook holds no copy of those headers: it reads them through `getResourceHeaders` (`packages/nuxt-security-module/src/runtime/nitro/plugins/routeRules.ts`), which takes the path's resolved route rules, so the page and the Worker's responses cannot disagree. The file rule covers every build file, which is harmless for a same-origin subresource, since the policy is checked only on a dedicated worker's script and on cross-origin loads.

A header change to those scripts never reaches a copy already cached. They are served `immutable` for a year, and the host's edge keeps its own copy for each `Accept-Encoding`, so a script cached before the change goes on being served without the new header until the edge's cache is purged, and a browser that fetched it meanwhile keeps its copy until its own cache is cleared. A file the change also renames is the exception, since no cache holds its new name. The service worker's precache is a copy too, and the worker answers a build file from it, so a copy it stored under an earlier header keeps that header; the worker sets the build folder's policy on every `/_nuxt/` copy it answers, which [the PWA page](../pwa/design.md) records, so a stored copy cannot refuse a dedicated worker's script.

### Subresource integrity

The module's `sri` is left at its default, so every script the page loads carries an `integrity` hash, and the scripts under `/_nuxt/` are served `immutable` and cached by the host's edge besides. That holds only while a file name never outlives its bytes, which Nuxt's `experimental.entryImportMap` breaks: under it a chunk imports the entry as `#entry`, so the chunk's hash leaves the entry's out, while Vite writes the entry's hashed name into the chunk's preload list after hashing. A deploy that changed only the entry would ship a chunk under its old name with new bytes, and a browser or edge holding the old bytes would fail the new integrity hash, so the page would never boot. `configuration/experimental.ts` turns the import map off, so a changed entry renames every chunk that reaches it.

### Permissions policy

`permissionsPolicy` scopes `camera`, `microphone`, `display-capture` and `fullscreen` to `self`, and also opens `autoplay`, `clipboard-read`, `clipboard-write` and `gamepad` to `self` for the features that call them, each named beside its entry in `configuration/security.ts`. The first three exist for calls — [voice and video](../../esbabbler/voice-video/design.md) cannot acquire tracks without them — and `fullscreen` for the PDF viewer and the call view's stage. Scoping to `self` rather than leaving them at the module default means an embedded third-party frame cannot inherit the app's grant.

### Request size

`requestSizeLimiter` is wired to `MAX_REQUEST_SIZE` alone, the constant that bounds the tRPC body. The module reads a request's limit from the route it matches, never from its `Content-Type`, so a request claiming `multipart/form-data` is held to the same limit as any other, and no route names a larger one, since no route reads a multipart body: files travel to R2 by presigned URL. `MAX_FILE_REQUEST_SIZE` bounds the declared size of an upload and is not a body limit. The upload path is documented in [file uploads](../file-uploads/design.md) — this config is only where the module is told about the body limit.

### The image policy

Members post arbitrary image links to each other, in a message or inside a resource's page or email, and an allowlist cannot enumerate the web, so `img-src` takes `https:` on every route. Profile and room images are the same class: the user's `image` is set by `updateUser` as a link given as is, or by a social provider's avatar on the provider's own CDN, so an allowlist would break sign-in avatars as well, and a room's `image` is a link its admin sets through `updateRoom`. A narrower policy per route cannot hold here: the app navigates on the client, so the document a session first loaded carries its policy to every page opened after it, and a room reached from the home page would keep the home page's list. A per-route widening under the messages route is rejected for exactly that. The one exception is user-uploaded images, which take only the image types `IMAGE_UPLOAD_MIME_TYPES` lists: an SVG served from the public assets host can carry script, so no profile image, room image, room emoji, call background, survey or webpage upload accepts one, and an SVG stored before this decision stays as it is. A resource's file upload refuses whatever its type's picker does not offer, in `ResourceFileMimeTypeMap` ([file uploads](../file-uploads/design.md)).

The accepted cost is a privacy one, and it is accepted rather than unnoticed: a rendered image is a request the viewer's browser makes to whatever origin the poster chose (for a profile image, the user or the provider behind their sign-in), so that origin learns every viewer's IP address and the moment they opened the room or the resource. Nothing mitigates it today. The only real fix is proxying message images through the app, which trades the leak for bandwidth, a cache and a fetch-side SSRF surface — worth revisiting when rooms hold people who do not already trust each other, not before.

## Deliberately off

- **`rateLimiter: false`** — the module ships an in-memory rate limiter, and the app has its own, built on Workers Rate Limiting bindings and shared across instances. Two mechanisms would mean two answers to the same question, so the module's is disabled and [rate limiting](../rate-limiting/design.md) is the single mechanism. better-auth is handed the same numbers but keeps its own per-process counters, which that page records.
- **The XSS validator is out of scope** — the upstream's "xssValidator", which runs every request body through `FilterXSS` and rejects the request if the filter would change it, which is the wrong test for this app in both directions. Under its default options it rejects ordinary text a message carries — `i <3 you`, `a < b`, a password containing `<` — and every mention the rich-text editor writes, whose attributes it strips; with `escapeHtml` turned off to let those through, it passes a `<script>` tag. That measurement was taken against the `xss` package the upstream module used, so no test keeps it. What the app does instead is sanitise rich text where it enters, at the Zod schemas every message, webhook body and post description passes through (`packages/shared/src/services/sanitizeHtml/sanitizeTextHtml.ts`), so what is stored is already what may be rendered. A validator that reads the body also starves the tRPC handler of it, which h3 2.x makes the rule rather than a defect: a request's body is a stream read once, so a middleware that consumes it owns it, and with the validator off nothing in front of the [tRPC module's](../../trpc-nuxt-module/README.md) handler reads it.

## Key files

Paths relative to `apps/web`; `packages/` ones to the repo root.

| File                                            | Role                                                                                                                                                                                                                                                          |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `configuration/modules.ts`                      | registers `nuxt-security-module` in the production module list only                                                                                                                                                                                           |
| `configuration/security.ts`                     | CSP, permissions policy, request size limits, disabled features                                                                                                                                                                                               |
| `server/plugins/nuxtAssets.ts`                  | the module's resolved resource headers, read through its `getResourceHeaders` from the rules the request's route resolves, on a response the Worker writes under `/_nuxt/`, and `no-store` on a miss there, so a file asked for before its deploy is not kept |
| `service-worker/sw.ts`                          | the embedder policy on each `/_nuxt/` copy the worker answers from its precache, so a copy stored under an earlier header does not refuse a worker                                                                                                            |
| `configuration/experimental.ts`                 | the entry import map off, so a chunk's name changes with its bytes                                                                                                                                                                                            |
| `shared/services/app/constants.ts`              | `MAX_REQUEST_SIZE`                                                                                                                                                                                                                                            |
| `packages/shared/src/services/app/constants.ts` | `MAX_FILE_REQUEST_SIZE`                                                                                                                                                                                                                                       |
