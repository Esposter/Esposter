# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [4.27.0](https://github.com/Esposter/Esposter/compare/v4.26.0...v4.27.0) (2026-12-31)

**Note:** Version bump only for package @esposter/infra

# [4.26.0](https://github.com/Esposter/Esposter/compare/v4.25.0...v4.26.0) (2026-12-27)

**Note:** Version bump only for package @esposter/infra

# [4.25.0](https://github.com/Esposter/Esposter/compare/v4.24.2...v4.25.0) (2026-12-26)

**Note:** Version bump only for package @esposter/infra

## [4.24.2](https://github.com/Esposter/Esposter/compare/v4.24.1...v4.24.2) (2026-12-19)

### Bug Fixes

* **ci:** resolve lint, declaration and OpenSpec check failures ([51a15aa](https://github.com/Esposter/Esposter/commit/51a15aa95ee8f7813382c1296e4651597e43bd7f))
* **infra:** the Cloudflare provider and remote cache token comments state where each comes from ([6dff384](https://github.com/Esposter/Esposter/commit/6dff3847f64ba6cd29cf6e5e34d009aab4d2387c))

## [4.24.1](https://github.com/Esposter/Esposter/compare/v4.24.0...v4.24.1) (2026-12-17)

**Note:** Version bump only for package @esposter/infra

# [4.24.0](https://github.com/Esposter/Esposter/compare/v4.23.0...v4.24.0) (2026-12-16)

**Note:** Version bump only for package @esposter/infra

# [4.23.0](https://github.com/Esposter/Esposter/compare/v4.22.0...v4.23.0) (2026-12-14)

### Features

* **review:** pin native Codex reviews to verified queue snapshots and fast-forward clean ones ([e708cd9](https://github.com/Esposter/Esposter/commit/e708cd9be890cf48f49a3263357f34d35c518965))
* **review:** retry pending work, share Claude settings and support advisory Codex pull requests ([05600d7](https://github.com/Esposter/Esposter/commit/05600d7a57b7cbe5311bd9eff70bf93c8cd6915c))

# [4.22.0](https://github.com/Esposter/Esposter/compare/v4.21.0...v4.22.0) (2026-12-05)

### Features

* **ci:** share the vp task cache through a remote cache at vp-cache.esposter.com ([883f6a0](https://github.com/Esposter/Esposter/commit/883f6a01bc28f9dcbe208190f08fae4c4bf768b5))

# [4.21.0](https://github.com/Esposter/Esposter/compare/v4.20.0...v4.21.0) (2026-12-03)

**Note:** Version bump only for package @esposter/infra

# [4.20.0](https://github.com/Esposter/Esposter/compare/v4.19.0...v4.20.0) (2026-12-02)

### Bug Fixes

* **infra:** CI.yaml is found by walking up to the repository root, since the bundled dist sits at a different depth from src ([a22adce](https://github.com/Esposter/Esposter/commit/a22adcea866f1b5c3fc711a1c29022840bb6fe49))
* **infra:** the repository keeps its own description until the owner picks the sentence ([25ea224](https://github.com/Esposter/Esposter/commit/25ea2241aebce868d3ae377cdc1e9469b54eb705))
* **realtime:** a recount the queue never delivers no longer pins its room's pending mark ([09b07b5](https://github.com/Esposter/Esposter/commit/09b07b551dac23de1b48039db363a96ac29fa2f6))

### Features

* **derived:** a failed mention write queues a room recount from its messages ([0adb7a7](https://github.com/Esposter/Esposter/commit/0adb7a7cf4b41a1119838d30f328d48834cb398c))
* **infra:** the GitHub repository describes itself with the site's own sentence ([1d9546d](https://github.com/Esposter/Esposter/commit/1d9546d2f67f7799017270694f66f11552494b58))

# [4.19.0](https://github.com/Esposter/Esposter/compare/v4.18.0...v4.19.0) (2026-11-27)

**Note:** Version bump only for package @esposter/infra

# [4.18.0](https://github.com/Esposter/Esposter/compare/v4.17.0...v4.18.0) (2026-11-27)

**Note:** Version bump only for package @esposter/infra

# [4.17.0](https://github.com/Esposter/Esposter/compare/v4.16.0...v4.17.0) (2026-11-25)

### Bug Fixes

* **ci:** the land test's spawn fake is a whole spawn result, and the backfill output's comment names no key the code does not hold ([4e77563](https://github.com/Esposter/Esposter/commit/4e77563eddd19fc8316362f8cce07503de6d2649))
* **infra:** the edge text set and the Brotli set share one db-schema export, which drops .xml ([349c2db](https://github.com/Esposter/Esposter/commit/349c2dbbfda78d0297b63d5c0f282eb9904e3846))
* **infra:** the R2 bucket factory names its return type, as isolated declarations require ([cbc98b1](https://github.com/Esposter/Esposter/commit/cbc98b183ee11305123065f1e57ed16d47d1eb9d))
* **infra:** the www record is named for its hostname, and the Cloudflare configuration has a file of its own ([3463c8c](https://github.com/Esposter/Esposter/commit/3463c8cb7da43b91ec0d6123f4983ab71579c5bf))
* **infra:** the zone's bypass rule for /sw.js and the build list is removed, since the zone never caches either ([9e35d46](https://github.com/Esposter/Esposter/commit/9e35d46dda1fe63d2a836c06488496f9da353707))
* **infra:** the zone's cache rules bypass the edge cache for /sw.js ([f45f8c0](https://github.com/Esposter/Esposter/commit/f45f8c0b2327bb05d686625d16c983ea09c32329))
* **lint:** the queue job map imports the cloudflare namespace as a type ([cd31b11](https://github.com/Esposter/Esposter/commit/cd31b11574b9e94d8abc2ba7bd978e2d2fecb378))
* **pwa:** the worker keeps the app manifest for offline, and the edge bypasses the build list and the worker script ([2dd4a75](https://github.com/Esposter/Esposter/commit/2dd4a753dd79ef9980aef0110c4840f17bd99e1b))

### Features

* **hosted-assets:** the hosted hostnames' JSON, XML, TSX and TMX are eligible for the edge cache, and the origin's Cache-Control sets their lifetime ([17cda47](https://github.com/Esposter/Esposter/commit/17cda475e7c4bc57adc3579519cfbcf8b7513887))
* **infra:** a backfill's D1 access is an account token with the D1 group alone, its value a stack output for ESC ([b77309d](https://github.com/Esposter/Esposter/commit/b77309dd452e5282073a3d267491dbe84bc65cd1))
* **infra:** every Cloudflare token is an account token resource with one consumer, made under the bootstrap token ([7cc5513](https://github.com/Esposter/Esposter/commit/7cc5513330f4730d00987d708c4bd3f37705d1e9))
* **infra:** hosted objects share one public bucket and one custom domain per environment ([36c819d](https://github.com/Esposter/Esposter/commit/36c819d00e6fd970b9d7871f8c0309dbe549df23))

# [4.16.0](https://github.com/Esposter/Esposter/compare/v4.15.0...v4.16.0) (2026-11-22)

### Features

* **infra:** esposter.com signs with DNSSEC and publishes a no-mail baseline, now that Cloudflare is its registrar ([930d0c9](https://github.com/Esposter/Esposter/commit/930d0c90b5312b8825ed73647a9b7d091db402e4))

# [4.15.0](https://github.com/Esposter/Esposter/compare/v4.14.0...v4.15.0) (2026-11-22)

**Note:** Version bump only for package @esposter/infra

# [4.14.0](https://github.com/Esposter/Esposter/compare/v4.13.0...v4.14.0) (2026-11-21)

**Note:** Version bump only for package @esposter/infra

# [4.13.0](https://github.com/Esposter/Esposter/compare/v4.12.0...v4.13.0) (2026-11-19)

**Note:** Version bump only for package @esposter/infra

# [4.12.0](https://github.com/Esposter/Esposter/compare/v4.11.0...v4.12.0) (2026-11-16)

### Bug Fixes

* **db:** the timeout and storage writers take SQLite's MAX, and the Azure search index definition is deleted ([e7824e4](https://github.com/Esposter/Esposter/commit/e7824e4e18b9f26a6ed0838b68d8561c535c8a9c))
* **infra:** no billing alert in the program, since the provider cannot declare the account's spend filter ([96c18ae](https://github.com/Esposter/Esposter/commit/96c18aee9e85b487a9204911f7eb09b7c75f3a80))
* **infra:** the buckets a browser reaches by presigned url answer CORS, and the public asset route allows any origin ([f074f9e](https://github.com/Esposter/Esposter/commit/f074f9efedae1a38871a1fa21e0f8a3377dabf2e))
* **infra:** the dead-letter prefix has an explicit type ([10f9b9f](https://github.com/Esposter/Esposter/commit/10f9b9f9a409298f11380d2e2d68914638d4d880))
* **infra:** the live Azure estate keeps frozen copies of the names the app retired, so the stack builds until teardown ([12617b3](https://github.com/Esposter/Esposter/commit/12617b3b2dd1e59317189110588f35d746946eae))
* **infra:** the send-todo-reminder queue, its dead-letter queue and consumer unprotect before their removal ([e7ce675](https://github.com/Esposter/Esposter/commit/e7ce67545561a78572fc1f9bbada0cc36476837a))
* **infra:** the user assets buckets delete data export archives after their retention ([0999fa0](https://github.com/Esposter/Esposter/commit/0999fa0544591786d1f83aa5f4b705242be739ce))
* **web:** public assets load cross-origin on their own host, and the CSP allows Cloudflare's analytics beacon ([76bb414](https://github.com/Esposter/Esposter/commit/76bb41465cc724e3843e9d5d5f67f539d709de1b))

### Features

* **infra:** each environment's private cutover archive bucket ([cd5ef9c](https://github.com/Esposter/Esposter/commit/cd5ef9c3ef81776a8432203c58a9a70fa63001d4))
* **infra:** esposter.com is the production web Worker's custom domain ([3ba1a0a](https://github.com/Esposter/Esposter/commit/3ba1a0af42d9669b9f9ee532af41da1686e57f0e))
* **infra:** every Cloudflare resource name built by the naming functions ([2f20a53](https://github.com/Esposter/Esposter/commit/2f20a534e08fcf1ec7889926dee5226e9b8d56c5))
* **infra:** every dead-letter queue has a consumer on the functions Worker ([1af41e7](https://github.com/Esposter/Esposter/commit/1af41e7eeb9afcbe6a3b7b7b47fb1c409b337c01))
* **infra:** JavaScript detections off with Bot Fight Mode, their only reader on the free plan ([91ebb7e](https://github.com/Esposter/Esposter/commit/91ebb7ecab583fd87d5a97df3ce72ed01b887126))
* **infra:** one Cloudflare naming rule, environment-first like Azure's, built by a function both Pulumi and the Workers call ([2489d27](https://github.com/Esposter/Esposter/commit/2489d2743afd3782679612e4a1c1df533cec98c2))
* **infra:** queue consumers take their retries from QueueJobMaxRetriesMap ([68f3af3](https://github.com/Esposter/Esposter/commit/68f3af3dc160c0ec97d09e0059f2020b86f92d91))
* **infra:** spec the Cloudflare program and lay its SQLite foundation ([f579c44](https://github.com/Esposter/Esposter/commit/f579c44ae7ac3ef95d4812c50d2daa6f7ec43529))
* **infra:** the Azure estate is torn down ([ea00884](https://github.com/Esposter/Esposter/commit/ea00884bf6eac9d40576ec3c45d72f859dab1da9))
* **infra:** the Cloudflare resources in Pulumi ([45fcbfe](https://github.com/Esposter/Esposter/commit/45fcbfe89baa40de0551fb817c9098b48c83df6c))
* **infra:** the cutover's archive buckets and next.esposter.com staging host are deleted ([3c1d3c1](https://github.com/Esposter/Esposter/commit/3c1d3c1f399408ec836454c8e5303d5293bb4d53))
* **infra:** the esposter.com zone, its DNS and redirect ruleset in Pulumi ([fa23043](https://github.com/Esposter/Esposter/commit/fa23043c709aae8de6e96cf6563b2e3edc959703))
* **infra:** the queue consumers and the deploy target the jobs and realtime Workers ([95d7d38](https://github.com/Esposter/Esposter/commit/95d7d383a5905bbece87f0378ee87aacca5ae7a5))
* **infra:** the zone's bot settings declared — Bot Fight Mode off, AI-bot blocking off, JS detections on ([f8e52f2](https://github.com/Esposter/Esposter/commit/f8e52f250dd198489170e91ce2c5706288b0441d))
* **live-queries:** a finished export tells its owner's panel to refetch ([4b5711d](https://github.com/Esposter/Esposter/commit/4b5711d985470ad49f2af5e1d23f3d542fd73f8a))
* **realtime:** reminders are rows in the person's object, and the scheduled-job queue, Scheduler and table go ([5f02a8d](https://github.com/Esposter/Esposter/commit/5f02a8d06cbf1d5e9cc49376798f3c27b8b73806))
* **scripts:** realtimekit:provision creates each environment's RealtimeKit app, presets, webhook and token ([0efe968](https://github.com/Esposter/Esposter/commit/0efe9687815c6cac8bb7a64cbd87c6fcc4333ce1))
* the cutover tool is deleted with its routes and the room object's import ([17c54c4](https://github.com/Esposter/Esposter/commit/17c54c455cd3b00d7538f2d47fa9d159647fe116))

# [4.11.0](https://github.com/Esposter/Esposter/compare/v4.10.1...v4.11.0) (2026-11-14)

**Note:** Version bump only for package @esposter/infra

## [4.10.1](https://github.com/Esposter/Esposter/compare/v4.10.0...v4.10.1) (2026-11-13)

**Note:** Version bump only for package @esposter/infra

# [4.10.0](https://github.com/Esposter/Esposter/compare/v4.9.0...v4.10.0) (2026-11-12)

**Note:** Version bump only for package @esposter/infra

# [4.9.0](https://github.com/Esposter/Esposter/compare/v4.8.0...v4.9.0) (2026-11-11)

### Bug Fixes

* review findings: private manifests carry no keywords and a test says so, the keyword lists drop a term the package does not use and gain h3 and one table-storage spelling, the homepage link has one source, and the skill keeps only the judgement the test cannot hold ([4dc8ba8](https://github.com/Esposter/Esposter/commit/4dc8ba82615a6ae39596866b4075a88e48039628))

# [4.8.0](https://github.com/Esposter/Esposter/compare/v4.7.0...v4.8.0) (2026-11-10)

**Note:** Version bump only for package @esposter/infra

# [4.7.0](https://github.com/Esposter/Esposter/compare/v4.6.0...v4.7.0) (2026-11-08)

### Bug Fixes

* **configuration:** the Functions deploy artifact and the Pulumi program stay one file ([72d693d](https://github.com/Esposter/Esposter/commit/72d693d07d36e40d881a75901dc8928991461d00))

# [4.6.0](https://github.com/Esposter/Esposter/compare/v4.5.0...v4.6.0) (2026-11-07)

### Features

* **functions:** an account deletion erases the text of its messages and removes an owned room's documents from the search index ([02fc7b1](https://github.com/Esposter/Esposter/commit/02fc7b17a442f7f29b131f6ade9db786aa2200c9))
* **infra:** the Function apps may delete documents from the search index through Entra, the search service accepts the token ([b9de575](https://github.com/Esposter/Esposter/commit/b9de575fc915415c86eb362bb3ca67b9edd2cfe4))

# [4.5.0](https://github.com/Esposter/Esposter/compare/v4.4.0...v4.5.0) (2026-11-05)

### Bug Fixes

* **infra:** the Actions allow-list pins only actions a workflow calls ([be0ceff](https://github.com/Esposter/Esposter/commit/be0ceffc708df8c724d889c3af82b53df17dae38))
* **infra:** the production origin is one constant the two Azure resources share ([09159ac](https://github.com/Esposter/Esposter/commit/09159ac71df096eaf78d74e80d8ba619496ad24a))

# [4.4.0](https://github.com/Esposter/Esposter/compare/v4.3.3...v4.4.0) (2026-10-30)

### Features

* **functions:** a profile image that lands after its account is gone deletes itself ([b81cbf4](https://github.com/Esposter/Esposter/commit/b81cbf49525af3921388b24c8a1299f337010a1d))
* **infra:** the application topic delivers PurgeSurveyResources to the function in each environment ([c985211](https://github.com/Esposter/Esposter/commit/c9852113bc76ea9832a3fb71bb67772bc0d22a77))
* **infra:** the DataExports container, its seven-day lifecycle rule and each environment's export subscription ([8e9cc98](https://github.com/Esposter/Esposter/commit/8e9cc9809d55c494af3d0b61dcb745f0e7f92cfd))
* **infra:** the DeleteAccount event subscription, in dev and prod, beside the purge's ([80bdfe6](https://github.com/Esposter/Esposter/commit/80bdfe6b0f0573a5782dd6c0471d83742357988d))
* **message:** a message upload is reserved against its uploader's allowance, and a forward charges each copy ([ea35a9f](https://github.com/Esposter/Esposter/commit/ea35a9fc3d40101a1539e3ab2a4563ca765073e2))

## [4.3.3](https://github.com/Esposter/Esposter/compare/v4.3.2...v4.3.3) (2026-10-22)

**Note:** Version bump only for package @esposter/infra

## [4.3.2](https://github.com/Esposter/Esposter/compare/v4.3.1...v4.3.2) (2026-10-21)

**Note:** Version bump only for package @esposter/infra

## [4.3.1](https://github.com/Esposter/Esposter/compare/v4.3.0...v4.3.1) (2026-10-21)

**Note:** Version bump only for package @esposter/infra

# [4.3.0](https://github.com/Esposter/Esposter/compare/v4.2.0...v4.3.0) (2026-10-21)

**Note:** Version bump only for package @esposter/infra

# [4.2.0](https://github.com/Esposter/Esposter/compare/v4.1.2...v4.2.0) (2026-10-14)

### Bug Fixes

* **ci:** the infra bundle snapshot matches CI's build with the Scorecard allowlist entry ([64cbf6c](https://github.com/Esposter/Esposter/commit/64cbf6ce87dfdcc1d180d0eb0ff23ff9733886ed))
* **ci:** the size snapshots of genshin-world, vue-phaserjs and infra match CI's builds ([70ac3c0](https://github.com/Esposter/Esposter/commit/70ac3c091474c8a0058dca8d0e354137f1b42c68))
* **ci:** the size snapshots of the seven packages match their current builds ([bf6a776](https://github.com/Esposter/Esposter/commit/bf6a776ce382feaa623bfa9cae712402e3f28f02))

## [4.1.2](https://github.com/Esposter/Esposter/compare/v4.1.1...v4.1.2) (2026-10-14)

**Note:** Version bump only for package @esposter/infra

## [4.1.1](https://github.com/Esposter/Esposter/compare/v4.1.0...v4.1.1) (2026-10-14)

**Note:** Version bump only for package @esposter/infra

# [4.1.0](https://github.com/Esposter/Esposter/compare/v4.0.0...v4.1.0) (2026-10-13)

### Bug Fixes

* **infra:** the renamed rulesets carry no aliases, their state renamed in place instead ([e7520e6](https://github.com/Esposter/Esposter/commit/e7520e6f33d5466ea1f5e921741f29d2ef89ef0d))
* **infra:** the ruleset and repository comments capitalize every line, the queue files import their constants once, and the outage test names no product ([a55f101](https://github.com/Esposter/Esposter/commit/a55f1014d9493e51fe444e4e4854df7294be48e4))
* **scripts:** the review opens a window's issues before main passes it, and each settler starts clean ([8c5ddd3](https://github.com/Esposter/Esposter/commit/8c5ddd340462962d45ff2a93dd0dc2542ef52f02))
* **scripts:** the review's tests hold their constants in the describe, the root manifest runs ai:review, requiredChecks reads the queue's ruleset, and the infra size snapshot follows the build ([e30b703](https://github.com/Esposter/Esposter/commit/e30b703d9ab7e025087fb43f998e0285e2460996))

### Features

* **ci:** the review's fix matrix runs per issue, and a settle job settles the issues the fixers leave open ([08f26f7](https://github.com/Esposter/Esposter/commit/08f26f7ed7c91d6636289d320e02d170f0c437b5))
* **infra:** a review label for the issues the review owes, and the functions bundle size and vendored zod follow the bump ([f0e1b78](https://github.com/Esposter/Esposter/commit/f0e1b7876a8c625bcc8c0d7ba02f2f54422dc065))
* **infra:** ai/queue is the default branch, so the review dispatches and Renovate targets it unconfigured ([339a20d](https://github.com/Esposter/Esposter/commit/339a20d6526e8c085cd53164a3ef50db23ebdc54))
* **infra:** the dev blob CORS admits the develop deployment origin with the localhost rule's methods and headers, and the develop Function App's BASE_URL reads the same DevelopDeploymentOrigin constant ([86877e9](https://github.com/Esposter/Esposter/commit/86877e90700d01d2f38992892c0b2f4c475b6eba))
* **infra:** the owner's principal gets Storage Blob Data Contributor on app-assets on both accounts, for the keyless game-data publish ([71586ff](https://github.com/Esposter/Esposter/commit/71586ff92c948172c69d4bdc5ef4230ecc51ba60))

# [4.0.0](https://github.com/Esposter/Esposter/compare/v3.9.0...v4.0.0) (2026-10-06)

### Bug Fixes

* main's lint, infra bundle size and unfiled-todo list after the world screen move ([a0d58bc](https://github.com/Esposter/Esposter/commit/a0d58bccdcda641b7694b6ac97a2bbce044b68f0))

### Features

* **infra:** allow voidzero-dev/setup-vp in the Actions allow-list ([a0b6ecf](https://github.com/Esposter/Esposter/commit/a0b6ecf84ca14bf7dc7099352a8a8f2f9a7214e1))

# [3.9.0](https://github.com/Esposter/Esposter/compare/v3.8.1...v3.9.0) (2026-10-01)

**Note:** Version bump only for package @esposter/infra

## [3.8.1](https://github.com/Esposter/Esposter/compare/v3.8.0...v3.8.1) (2026-09-30)

**Note:** Version bump only for package @esposter/infra

# [3.8.0](https://github.com/Esposter/Esposter/compare/v3.7.0...v3.8.0) (2026-09-30)

**Note:** Version bump only for package @esposter/infra

# [3.7.0](https://github.com/Esposter/Esposter/compare/v3.6.0...v3.7.0) (2026-09-29)

**Note:** Version bump only for package @esposter/infra

# [3.6.0](https://github.com/Esposter/Esposter/compare/v3.5.1...v3.6.0) (2026-09-29)

**Note:** Version bump only for package @esposter/infra

## [3.5.1](https://github.com/Esposter/Esposter/compare/v3.5.0...v3.5.1) (2026-09-28)

**Note:** Version bump only for package @esposter/infra

# [3.5.0](https://github.com/Esposter/Esposter/compare/v3.4.0...v3.5.0) (2026-09-28)

**Note:** Version bump only for package @esposter/infra

# [3.4.0](https://github.com/Esposter/Esposter/compare/v3.3.0...v3.4.0) (2026-09-26)

**Note:** Version bump only for package @esposter/infra

# [3.3.0](https://github.com/Esposter/Esposter/compare/v3.2.0...v3.3.0) (2026-09-26)

### Bug Fixes

* **ci:** repair the red coverage shards on main ([4c0ddf6](https://github.com/Esposter/Esposter/commit/4c0ddf6c4beba96b52deeca564293763cdc80270))
* main goes green — a typecheck, two lint reds, four failing tests and two size snapshots ([d3ad39f](https://github.com/Esposter/Esposter/commit/d3ad39fd18fcd6b69cb10dd3733c90afaff5694a))
* main reads the cards it ships — the rename's other half lands, and the graph, the infra snapshot and a restated rule catch up ([621605e](https://github.com/Esposter/Esposter/commit/621605e0343ecd67baf7dbffb743bd568973a02d))

### Features

* **infra:** declare the triage labels and the typed-decision key ([750215b](https://github.com/Esposter/Esposter/commit/750215b214d6e52a72b09a8f8cf39a1aa35f21fc))
* **infra:** the one free-tier Speech account, and its key as a secret stack output ([9448105](https://github.com/Esposter/Esposter/commit/9448105ddee17858cc988e675372c1f48f92301f))
* **infra:** the speech account leaves the estate — protect off, then the resource and its key output destroyed ([45962e4](https://github.com/Esposter/Esposter/commit/45962e4264961efdbac6b33860d8927388ed5fc9))
* **resource:** read a large document straight from Blob Storage ([505c2b3](https://github.com/Esposter/Esposter/commit/505c2b3d0b68c8b00992ec9c066ce777f6c45e64))

# [3.2.0](https://github.com/Esposter/Esposter/compare/v3.0.0...v3.2.0) (2026-09-17)

### Bug Fixes

* **infra, virrun, xml2js:** answer the first review window ([5544143](https://github.com/Esposter/Esposter/commit/554414358a61ee467868246ebfa739afc69dcf47))
* **lint:** the type-import split's sort reaches the files the rule change left unsorted ([3f6663f](https://github.com/Esposter/Esposter/commit/3f6663fe2375f654a8c5adfec0cb88fa3f418617))
* **readme:** the two app READMEs link the docs site root, since typedoc builds no page for an app ([1139d79](https://github.com/Esposter/Esposter/commit/1139d79fa423315211b97918e2aa0a0f93e01a90))

### Features

* **infra:** a branch's name says whose it is, and a collaborator's work enters the queue from external/ ([bd19131](https://github.com/Esposter/Esposter/commit/bd19131394aa86296df7e8a3bebabb827a804d5e))
* **infra:** private vulnerability reporting on, and the Secret Protection surfaces recorded as refused ([22fa8c8](https://github.com/Esposter/Esposter/commit/22fa8c85be7de572b5e7dd4b409efc08b0d9ffe0))
* **infra:** the GitHub defaults nobody declared become resources ([fbc84e2](https://github.com/Esposter/Esposter/commit/fbc84e28223e2677d7c9b113f838af3ceac75b20))
* **lint:** consistent-type-imports is on for .ts ([3a425e3](https://github.com/Esposter/Esposter/commit/3a425e330adbd87ae137d5c0ea3502e0d1425b04))
* **scripts:** the review collector — an idempotent cycle that drains findings and ports queue windows onto develop ([a25c526](https://github.com/Esposter/Esposter/commit/a25c526a3a20ae448342513df78bfb60024fb291))

# [3.1.0](https://github.com/Esposter/Esposter/compare/v3.0.0...v3.1.0) (2026-09-17)

### Bug Fixes

* **infra, virrun, xml2js:** answer the first review window ([5544143](https://github.com/Esposter/Esposter/commit/554414358a61ee467868246ebfa739afc69dcf47))
* **lint:** the type-import split's sort reaches the files the rule change left unsorted ([3f6663f](https://github.com/Esposter/Esposter/commit/3f6663fe2375f654a8c5adfec0cb88fa3f418617))
* **readme:** the two app READMEs link the docs site root, since typedoc builds no page for an app ([1139d79](https://github.com/Esposter/Esposter/commit/1139d79fa423315211b97918e2aa0a0f93e01a90))

### Features

* **infra:** a branch's name says whose it is, and a collaborator's work enters the queue from external/ ([bd19131](https://github.com/Esposter/Esposter/commit/bd19131394aa86296df7e8a3bebabb827a804d5e))
* **infra:** private vulnerability reporting on, and the Secret Protection surfaces recorded as refused ([22fa8c8](https://github.com/Esposter/Esposter/commit/22fa8c85be7de572b5e7dd4b409efc08b0d9ffe0))
* **infra:** the GitHub defaults nobody declared become resources ([fbc84e2](https://github.com/Esposter/Esposter/commit/fbc84e28223e2677d7c9b113f838af3ceac75b20))
* **lint:** consistent-type-imports is on for .ts ([3a425e3](https://github.com/Esposter/Esposter/commit/3a425e330adbd87ae137d5c0ea3502e0d1425b04))
* **scripts:** the review collector — an idempotent cycle that drains findings and ports queue windows onto develop ([a25c526](https://github.com/Esposter/Esposter/commit/a25c526a3a20ae448342513df78bfb60024fb291))

# [3.0.0](https://github.com/Esposter/Esposter/compare/v2.40.0...v3.0.0) (2026-09-12)

### Bug Fixes

* **infra:** the restore PUT also follows a timed-out read ([625956f](https://github.com/Esposter/Esposter/commit/625956fd23e1531c3fbcb9de11cce064450c0ed4))
* **lint:** the declaration-file exemption reaches .d.mts and .d.cts, and the restore PUT's gate says why it is any failed read ([92b583e](https://github.com/Esposter/Esposter/commit/92b583ea5c774ae609d6d199d87fd107ffb98d36))
* **release:** carry every workspace member's version, not just packages/* ([c066526](https://github.com/Esposter/Esposter/commit/c066526539227321db023523f86c60afb7755c46))
* wip ([2ced3b3](https://github.com/Esposter/Esposter/commit/2ced3b30b30cf09d33d5cb96f1f60c2f5bb5a083))

# [2.39.0](https://github.com/Esposter/Esposter/compare/v2.38.1...v2.39.0) (2026-09-04)

### Bug Fixes

* **azure-functions:** declare the entry point the Functions host loads ([b3a3721](https://github.com/Esposter/Esposter/commit/b3a3721bd388d0787c4d5e483dddccb27f59f431))
* **ci:** resnapshot the infra bundle for the shorter action pattern ([9bb18a6](https://github.com/Esposter/Esposter/commit/9bb18a6ecfc5f12b520d7d6740c664a29699679f))
* **ci:** unbreak the function deploy pnpm 12 broke, and pin the rule ([6c874d2](https://github.com/Esposter/Esposter/commit/6c874d274abeab8072e782838c709f9db86bff7f))
* **infra:** fetch each Function App's package with its own identity ([1e45b4b](https://github.com/Esposter/Esposter/commit/1e45b4b6a96bcec9c6c5d52d15ebbac8554f23ff))
* **storage:** reject a BlobCreated event older than the one already applied ([6ec9ce8](https://github.com/Esposter/Esposter/commit/6ec9ce891ae2cf1a3f2f1ec27b8f78b405891ef5))

### Performance Improvements

* **ci:** install pnpm and node from GitHub releases via pnpm/setup ([60cd635](https://github.com/Esposter/Esposter/commit/60cd6359cb01ce321529629ed06f92e954a06209))
* **platform:** a private package emits no declarations ([fa31aa4](https://github.com/Esposter/Esposter/commit/fa31aa4b26d5ba1d3e1573e2d1464990dd9272cb))
* **platform:** the build generates its own barrel, and skips it when it can ([696835c](https://github.com/Esposter/Esposter/commit/696835c457837d8737b8cd09b940dc97577cfc24))

## [2.38.1](https://github.com/Esposter/Esposter/compare/v2.38.0...v2.38.1) (2026-08-23)

### Bug Fixes

* **build:** export source under a condition, so Node still resolves the build ([42fb8d4](https://github.com/Esposter/Esposter/commit/42fb8d471a8917cc53d9b105fddfc481fc58ddaf))
* **build:** keep workspace source out of Node's own module loader ([4c3bfdd](https://github.com/Esposter/Esposter/commit/4c3bfddaf246c21f03d103a7aac44c7de9b8f97d))

# [2.38.0](https://github.com/Esposter/Esposter/compare/v2.37.2...v2.38.0) (2026-08-23)

### Bug Fixes

* **ci:** make Merge Coverage fail instead of skip, and unstick main ([0f78c22](https://github.com/Esposter/Esposter/commit/0f78c2277f9d15a3b7f85a82b3d74281dd1f2253)), closes [#1070](https://github.com/Esposter/Esposter/issues/1070)

## [2.37.2](https://github.com/Esposter/Esposter/compare/v2.37.1...v2.37.2) (2026-08-14)

**Note:** Version bump only for package @esposter/infra

## [2.37.1](https://github.com/Esposter/Esposter/compare/v2.37.0...v2.37.1) (2026-08-14)

**Note:** Version bump only for package @esposter/infra

# [2.37.0](https://github.com/Esposter/Esposter/compare/v2.36.0...v2.37.0) (2026-08-14)

### Bug Fixes

* answer the review on the filter pills, the reorder recipe and the probe ([8591234](https://github.com/Esposter/Esposter/commit/8591234e8cdeae520d0fbe3f90a2ef71beaac7f9))
* **build:** stop the shared build preset from squatting on configuration's own build config ([7926319](https://github.com/Esposter/Esposter/commit/792631944592810a2a60eb24184fdd0c3de45555))
* code review comments ([813b854](https://github.com/Esposter/Esposter/commit/813b854939772e4f8600b85116a22dfbe6374d2b))
* lint and snapshots ([cba23c7](https://github.com/Esposter/Esposter/commit/cba23c7f291eee44e615e0f226d0d4cbf1a6da78))
* lint and snapshots ([bb38abb](https://github.com/Esposter/Esposter/commit/bb38abbab7430f5d86d8b2eecf744d2648c0c062))

# [2.36.0](https://github.com/Esposter/Esposter/compare/v2.35.0...v2.36.0) (2026-07-30)

### Bug Fixes

* address CodeRabbit findings on storage-quotas and policy rename ([a0af799](https://github.com/Esposter/Esposter/commit/a0af799b148b9566fd3c639f88793f7ad35dd772))
* address post-merge code review findings ([548024d](https://github.com/Esposter/Esposter/commit/548024df27a73e4b9a8f1467c91717c734021812))
* CI failures, CodeRabbit findings, and Basic-tier reminder dedupe ([96fd87a](https://github.com/Esposter/Esposter/commit/96fd87a1af102dd0314d60b040d3199e546848aa))
* close lint findings on the resource cleanup tests ([c1c3230](https://github.com/Esposter/Esposter/commit/c1c323010a0ef3c9391050962571c07376a813a0))
* close the CodeRabbit findings on the publish/replay cohort ([c8db3a5](https://github.com/Esposter/Esposter/commit/c8db3a5651104c7420d5efc3e6119adb54c5b08a))
* close the develop-to-main review findings ([3f29155](https://github.com/Esposter/Esposter/commit/3f29155a720cebf09405c443aa1f5e0ffbb4f04e))
* close the remaining develop-to-main review findings ([358e350](https://github.com/Esposter/Esposter/commit/358e3504c273bf91fad6ec96f4d30092d0cc92fa))
* code review comments ([a739015](https://github.com/Esposter/Esposter/commit/a739015af42462afb2890c6532220a86b974b1c9))
* docs ([a8e82da](https://github.com/Esposter/Esposter/commit/a8e82dac4f8eca451a036e4bda8f8aa61aa4df3f))
* **infra:** grant the Logic App identities EventGrid Contributor ([70a8594](https://github.com/Esposter/Esposter/commit/70a85940e19fe91c375f9a23af2794329b0edcc2))
* **infra:** let the event subscription watchdog write its dead-letter link ([ffb50ab](https://github.com/Esposter/Esposter/commit/ffb50ab6d6a0b95053f92fb5eea1f13264797abb))
* **infra:** tear down the storage system-topic subscription with the guard ([d9a4807](https://github.com/Esposter/Esposter/commit/d9a4807cf3d5f5f2b50d6a623169208140eb4557))
* lint ([4c7d254](https://github.com/Esposter/Esposter/commit/4c7d25424784f4632d82778e22b7ece6a48f51c7))
* lint and tests ([d3dc93a](https://github.com/Esposter/Esposter/commit/d3dc93a81f1bb0dca065d47ed91c7ab252579979))
* pulumi ([beae6b8](https://github.com/Esposter/Esposter/commit/beae6b82efcf850e3b6e1b8492148d2eed265a95))
* resolve notify closures by binding, restore dead-lettering on recreate ([14bb140](https://github.com/Esposter/Esposter/commit/14bb1404ff931ba1657178b8a1dd1b7fb1ac9f83))
* snapshot ([01966c3](https://github.com/Esposter/Esposter/commit/01966c3534f5bfd6e389239be4fd9cb94ba8b02a))
* snapshot ([6b137e7](https://github.com/Esposter/Esposter/commit/6b137e7366439814ad41c165bd864b28435bd425))
* snapshots ([7e6429c](https://github.com/Esposter/Esposter/commit/7e6429c68b51eb9e6cbf064fab938eee349d87c2))
* snapshots ([881ecb1](https://github.com/Esposter/Esposter/commit/881ecb15f284319aa6867ccb42b7a7269a9cae66))
* snapshots ([d505054](https://github.com/Esposter/Esposter/commit/d505054f6b852fca4fb57131c682cc8a8e1d7466))
* snapshots ([f5eadf4](https://github.com/Esposter/Esposter/commit/f5eadf4a15126ab6c3de9d088f1419bd6ea625db))
* status checks and snapshots ([d5865d6](https://github.com/Esposter/Esposter/commit/d5865d6e27cdab38240462b59ccf51e668aa1a5a))
* tests ([97bdc81](https://github.com/Esposter/Esposter/commit/97bdc81353183907175d54eb2e6f7cd2cd863a4f))
* types and tests ([e866d77](https://github.com/Esposter/Esposter/commit/e866d772c57ad1f320603b053674729c11713fb8))
* wip ([60a99b8](https://github.com/Esposter/Esposter/commit/60a99b8dde872db6cbc0dd5ac1e006439f3e2881))
* wip ([b02cc3b](https://github.com/Esposter/Esposter/commit/b02cc3b3d3e90cb6215ccbe21d15c9234cadb765))
* wip ([efe6f55](https://github.com/Esposter/Esposter/commit/efe6f553039e9e05c48ed7600073748038a75f6d))

### Features

* Add process blob deletion handler ([1d66a2c](https://github.com/Esposter/Esposter/commit/1d66a2c6a445de75e285c5ae2629d75d939c13b0))
* **infra:** adopt Function App runtime settings into Pulumi ([7b36e3b](https://github.com/Esposter/Esposter/commit/7b36e3b3b3bc83a8d924025ac656ffe5752d52b4))
* **infra:** automatic dead-letter replay with attempt cap and quarantine ([4874ab6](https://github.com/Esposter/Esposter/commit/4874ab6677872e4970b54c7c5dfcc2acf5355447))
* **infra:** cap Log Analytics daily ingestion and adaptively sample App Insights ([0dbd500](https://github.com/Esposter/Esposter/commit/0dbd5004f658d9649302b9435c065a47dd6a1f4c)), closes [high-volume](https://github.com/hi/issues/volume)
* **infra:** Event Grid dead-letter container, retry tightening, and replay script ([df83e24](https://github.com/Esposter/Esposter/commit/df83e246ced8a7be1d5ce415544ca7e5ac0d09e1))
* **platform:** TodoList due reminders ([78089f2](https://github.com/Esposter/Esposter/commit/78089f2475bc87e3070e3db57890d6f4507a282d))

### Reverts

* drop spurious alias on paEsposter001 ([515051d](https://github.com/Esposter/Esposter/commit/515051d5761985d6507b1dc8907309757b12b89b))

# [2.35.0](https://github.com/Esposter/Esposter/compare/v2.34.2...v2.35.0) (2026-07-15)

### Features

* migrate to service bus ([60572d9](https://github.com/Esposter/Esposter/commit/60572d945321e2953abd3bb43f61553c7221f43d))

## [2.34.2](https://github.com/Esposter/Esposter/compare/v2.34.1...v2.34.2) (2026-07-05)

**Note:** Version bump only for package @esposter/infra

## [2.34.1](https://github.com/Esposter/Esposter/compare/v2.34.0...v2.34.1) (2026-07-04)

**Note:** Version bump only for package @esposter/infra

# [2.34.0](https://github.com/Esposter/Esposter/compare/v2.33.0...v2.34.0) (2026-07-04)

**Note:** Version bump only for package @esposter/infra

# [2.33.0](https://github.com/Esposter/Esposter/compare/v2.32.1...v2.33.0) (2026-07-03)

### Bug Fixes

* cleanup debug logs ([fa0a35d](https://github.com/Esposter/Esposter/commit/fa0a35daae80aadf3d32745aec9b4e5c165cc614))

## [2.32.1](https://github.com/Esposter/Esposter/compare/v2.32.0...v2.32.1) (2026-07-01)

**Note:** Version bump only for package @esposter/infra

# [2.32.0](https://github.com/Esposter/Esposter/compare/v2.31.1...v2.32.0) (2026-07-01)

### Bug Fixes

* correct Build Packages required check context for reusable workflow ([938ac99](https://github.com/Esposter/Esposter/commit/938ac995c80421f2e949bf82bf3d9134a38cd2e6))
* lint ([e9f93c2](https://github.com/Esposter/Esposter/commit/e9f93c29d3ab8c559a2c4cec00245149df1ac54e))

## [2.31.1](https://github.com/Esposter/Esposter/compare/v2.31.0...v2.31.1) (2026-06-25)

**Note:** Version bump only for package @esposter/infra

# [2.31.0](https://github.com/Esposter/Esposter/compare/v2.30.0...v2.31.0) (2026-06-25)

### Bug Fixes

* update perms ([362b962](https://github.com/Esposter/Esposter/commit/362b962eee76c753b37883b963869dcce2f81538))

# [2.30.0](https://github.com/Esposter/Esposter/compare/v2.29.0...v2.30.0) (2026-06-24)

**Note:** Version bump only for package @esposter/infra

# [2.29.0](https://github.com/Esposter/Esposter/compare/v2.28.0...v2.29.0) (2026-06-21)

### Bug Fixes

* **infra:** stop native auto-delete nuking develop on merge ([5dae10b](https://github.com/Esposter/Esposter/commit/5dae10b60ca750cff0ac9fba0f89b7fb6e4ea1c8))
* lint ([5b8545e](https://github.com/Esposter/Esposter/commit/5b8545ec26e59a1b066d138e6c03dca9112c5c02))
* remove unnecessary ruleset ([b8ab2fa](https://github.com/Esposter/Esposter/commit/b8ab2fae9b7decbee3f3c75efb6be71494a756f9))
* test ([4484052](https://github.com/Esposter/Esposter/commit/4484052dd587b62985ffe8925e8f3ce6608304d4))
* unifying vitest ([8e3e6bf](https://github.com/Esposter/Esposter/commit/8e3e6bf186a7fecbd3054cf5b9e80e5763d3c8b0))

### Features

* Add github resources ([81f1c0c](https://github.com/Esposter/Esposter/commit/81f1c0c0677321943fccd9c486332b549d756334))
* **infra:** add branch-creation ruleset, dedupe github actor IDs and repo name ([2e3af97](https://github.com/Esposter/Esposter/commit/2e3af97b1dfaa4fd4ceba073f46d83e836a3247f))
* **infra:** finalize GitHub provider (v12) and harden repo settings ([76c6d98](https://github.com/Esposter/Esposter/commit/76c6d982bde4edf2c1c1319a53488c658e77720f))

### Performance Improvements

* tier old message attachments to cool/cold to cut blob storage cost ([9f6881e](https://github.com/Esposter/Esposter/commit/9f6881edb63e601d2091ed52194362701daa7e66))

# [2.28.0](https://github.com/Esposter/Esposter/compare/v2.27.0...v2.28.0) (2026-06-14)

### Bug Fixes

* cleanup unnecessary numbers and time to use dayjs durations ([028ec14](https://github.com/Esposter/Esposter/commit/028ec144d8c9943b7d691ed70874362d49937c26))
* code review comments ([3c654a9](https://github.com/Esposter/Esposter/commit/3c654a9376d85ff05d8e69acf372aca775830c6a))
* code review comments ([61cbffd](https://github.com/Esposter/Esposter/commit/61cbffd5767549d1a787bbd3bc0193bfd78733d4))
* snapshots and dev env for now ([c774f1c](https://github.com/Esposter/Esposter/commit/c774f1c58f72f5274c74bc97eca204d30bbc09ee))

### Features

* wip ([4f094da](https://github.com/Esposter/Esposter/commit/4f094da70109cc17533f2e6d70bd995fac477d0d))

# [2.27.0](https://github.com/Esposter/Esposter/compare/v2.26.0...v2.27.0) (2026-06-05)

**Note:** Version bump only for package @esposter/infra

# [2.26.0](https://github.com/Esposter/Esposter/compare/v2.25.0...v2.26.0) (2026-06-01)

### Bug Fixes

* add isWindows check ([2b101a5](https://github.com/Esposter/Esposter/commit/2b101a5b8d67bb0751d1c7ef01b0253e6aef8190))
* add missing resource ([4c52914](https://github.com/Esposter/Esposter/commit/4c52914ef1666d24fc3419cb8cb72e4d207aa0ab))
* delete unused files ([106bf08](https://github.com/Esposter/Esposter/commit/106bf08e5feb745648c78c1cd1d671d38b786b31))
* format + perms ([5231b9a](https://github.com/Esposter/Esposter/commit/5231b9a3ec19477ee70573477273d7ba312d3659))
* lint and test snapshots to include linux ([2389fbc](https://github.com/Esposter/Esposter/commit/2389fbc9f692c65fcff37f5e4e766af6b3e3f722))
* wip tests ([87dcb4d](https://github.com/Esposter/Esposter/commit/87dcb4db2a8b0b2d3de7d9eca87d6daab9a47056))

### Features

* Add dts bundle size tests ([dfc255a](https://github.com/Esposter/Esposter/commit/dfc255a50259cc6364b6edd97dcd5403c775aa1d))
* Add remaining bundle tests ([d9b0f1a](https://github.com/Esposter/Esposter/commit/d9b0f1a0cd27ac92e8921bc23e0ed0ddcf337a1d))

# [2.25.0](https://github.com/Esposter/Esposter/compare/v2.24.0...v2.25.0) (2026-05-21)

### Bug Fixes

* action groups are global ([25bb5f7](https://github.com/Esposter/Esposter/commit/25bb5f776e2103741d6db77edceea4e9323f9134))
* add files ([431a94a](https://github.com/Esposter/Esposter/commit/431a94adb5cd4960ef7b37c39c521c1603db9bf9))
* add files and fix urls ([603940c](https://github.com/Esposter/Esposter/commit/603940cef493450b32e72699e29e09ceda88473d))
* add require application ([0846a6f](https://github.com/Esposter/Esposter/commit/0846a6fa5f9820fc63963063fbdca063bd27ffbc))
* cleanup and refactor names ([9c74dc1](https://github.com/Esposter/Esposter/commit/9c74dc14004ece7f75bbf7918807a74d0d0b6e34))
* cleanup bgt resources ([ea08ee0](https://github.com/Esposter/Esposter/commit/ea08ee0cfc28dde7e2e9e49d96c976e9fda3aef7))
* correct stale rollback sections and idempotent search indexer commands ([806b653](https://github.com/Esposter/Esposter/commit/806b653fa30ba0982ddd04a2860a95ca79e75968))
* drift ([9968475](https://github.com/Esposter/Esposter/commit/9968475a490ac8cd3c2d0305df2f6ec7912fc4d3))
* externalize @azure/functions to include Worker.js in deployment ([2461160](https://github.com/Esposter/Esposter/commit/2461160677af3f5f2c47a7cdaf41212fb063a7ca))
* function apps finally ([1701fa4](https://github.com/Esposter/Esposter/commit/1701fa440caf0f5757290da6d434e2e6f05a2ad8))
* infra ([500d6b1](https://github.com/Esposter/Esposter/commit/500d6b19eaf4a435bc7667c77118e9df92dd556b))
* infra ([6061760](https://github.com/Esposter/Esposter/commit/6061760aa0e560269cfed55bfee83e3db1c6baf3))
* lint ([8cb10ad](https://github.com/Esposter/Esposter/commit/8cb10ad0aeb0c2794f6a6b95c4e999e53361f1d4))
* lint ([994a0af](https://github.com/Esposter/Esposter/commit/994a0af8723a48b242c978a14b27bbf0f16a89ca))
* lint ([151cf5e](https://github.com/Esposter/Esposter/commit/151cf5e89138d5cd2db9728023b1132b8326858a))
* lint ([7e6c918](https://github.com/Esposter/Esposter/commit/7e6c918d2bb2099865375d4b9ccd217e86e8cacc))
* node memory + update naming conventions ([3ed843a](https://github.com/Esposter/Esposter/commit/3ed843ae7b0b29e11f060484ae922629490d252b))
* redeploy ([b7e3517](https://github.com/Esposter/Esposter/commit/b7e3517d7d75544de8d9ec9f241f4a92654e0549))
* search index ([4e6e0fe](https://github.com/Esposter/Esposter/commit/4e6e0fece59f0920d6e0122c0f59fb2035ef42c5))
* types and build docs warnings ([e1e70e2](https://github.com/Esposter/Esposter/commit/e1e70e2e21e7c4c70cdb0b4e73c1c2a4f6db3d09))
* update role assignments to be least privilege ([6ad529c](https://github.com/Esposter/Esposter/commit/6ad529cb09f8811d491c45fd073a69f390b83fba))
* v1 ([44fd2ca](https://github.com/Esposter/Esposter/commit/44fd2cab83e3c2b22f9ed1d4d75cca3538560238))
* v2 ([7d251b8](https://github.com/Esposter/Esposter/commit/7d251b8b5bec920fb3e1754d76bbc8127f57e199))
* v4 ([b64e142](https://github.com/Esposter/Esposter/commit/b64e1422f83357df11ca1bc14e4e8280207e2c93))

### Features

* Add docs ([c049c14](https://github.com/Esposter/Esposter/commit/c049c14c4ce23ca40bf8eb10b0d1e49673c6e60f))
* add migration plan ([87871d6](https://github.com/Esposter/Esposter/commit/87871d6d3ee77f4a9e2f4fafb11d99fc5e5cb4be))
* add migration plan ([8d8620f](https://github.com/Esposter/Esposter/commit/8d8620f7c79a12e0b4570b6ca57b10fdeca68ac3))
* add migration step version plan ([1a67540](https://github.com/Esposter/Esposter/commit/1a675404743d0f31b6397ce9bdf6a6ac56e1e472))
* Add role assignments ([dc0c2a9](https://github.com/Esposter/Esposter/commit/dc0c2a97af93c127bf2cbd978a58ebf677ccff9a))
* Add role assignments ([db2473e](https://github.com/Esposter/Esposter/commit/db2473e64762593ff9ea68bbb6555c1603132e1f))
* finalize namings ([bc69a7c](https://github.com/Esposter/Esposter/commit/bc69a7c4c5c17d59f97a50a4310d78fd2d6c7fb4))
