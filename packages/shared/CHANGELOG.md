# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [4.27.0](https://github.com/Esposter/Esposter/compare/v4.26.0...v4.27.0) (2026-12-31)

### Bug Fixes

* **tooling:** preserve membership guards and align formatting with Oxc ([b8aac2f](https://github.com/Esposter/Esposter/commit/b8aac2fdda5bc303099210b8c3837075ff83a0d7))

# [4.26.0](https://github.com/Esposter/Esposter/compare/v4.25.0...v4.26.0) (2026-12-27)

**Note:** Version bump only for package @esposter/shared

# [4.25.0](https://github.com/Esposter/Esposter/compare/v4.24.2...v4.25.0) (2026-12-26)

### Bug Fixes

* **ci:** pin the sanitize-html SMIL advisory and clear the queue's inherited lint and docs reds ([9099faa](https://github.com/Esposter/Esposter/commit/9099faa1a2fb76fd2f2aee2e03cc7b56d4e66c28))

## [4.24.2](https://github.com/Esposter/Esposter/compare/v4.24.1...v4.24.2) (2026-12-19)

**Note:** Version bump only for package @esposter/shared

## [4.24.1](https://github.com/Esposter/Esposter/compare/v4.24.0...v4.24.1) (2026-12-17)

**Note:** Version bump only for package @esposter/shared

# [4.24.0](https://github.com/Esposter/Esposter/compare/v4.23.0...v4.24.0) (2026-12-16)

**Note:** Version bump only for package @esposter/shared

# [4.23.0](https://github.com/Esposter/Esposter/compare/v4.22.0...v4.23.0) (2026-12-14)

### Bug Fixes

* **shared:** a failed transaction nobody reads is logged, not left unhandled ([2446fbc](https://github.com/Esposter/Esposter/commit/2446fbc1b0cf1789a7497a2505b67138571fa888))
* **shared:** drop getResult's directive over the toAppError import it never covered ([7cf8bb9](https://github.com/Esposter/Esposter/commit/7cf8bb9e83af23c7b101f8ad85f8c994fa9a96a6))
* **shared:** scope getResult's neverthrow exemption to its one import ([3323e3d](https://github.com/Esposter/Esposter/commit/3323e3de425e3d431883122a029119046da1f43f))
* **shared:** the getResult directive sits on the fromThrowable import it exempts ([93d5f64](https://github.com/Esposter/Esposter/commit/93d5f6454d6e2b513c8bec2f8b8b09ff2e2e8a94))
* **shared:** the neverthrow exemption in getResult scopes to its one import ([4ad4c66](https://github.com/Esposter/Esposter/commit/4ad4c66b30b5f7e191d3d73520fc48efe965cca0))
* **shared:** the profanity NOTICE moves beside the word list it licenses ([ed517c8](https://github.com/Esposter/Esposter/commit/ed517c84548f278cdfeb77a5cdc3f7fdb0eaca83))
* **shared:** the util helpers hold one function per file, and two walks stop misreading their input ([9b85a32](https://github.com/Esposter/Esposter/commit/9b85a324c032c89e688bb08a47b7b775c260d90c))

# [4.22.0](https://github.com/Esposter/Esposter/compare/v4.21.0...v4.22.0) (2026-12-05)

### Bug Fixes

* **ci:** pin the DOMPurify template-scrub advisory, move the watch day, and write the guard's mode check without a template placeholder ([2f08350](https://github.com/Esposter/Esposter/commit/2f08350da402c19628187cd6328ff95063edde6a))

### Features

* **shared:** an ordered value set is marked OrderedValueSet, the sorting rule keeps its order, and getKeys reads it ([4f86beb](https://github.com/Esposter/Esposter/commit/4f86bebe5a8f4f5c7ae6f82a88be41b0b2110ed1))

# [4.21.0](https://github.com/Esposter/Esposter/compare/v4.20.0...v4.21.0) (2026-12-03)

**Note:** Version bump only for package @esposter/shared

# [4.20.0](https://github.com/Esposter/Esposter/compare/v4.19.0...v4.20.0) (2026-12-02)

### Bug Fixes

* **bench:** a type bench case reads its mapped type to a leaf, and each result names the installed compiler ([5574d66](https://github.com/Esposter/Esposter/commit/5574d667024ac856eedf06320c0d9529921a8b43))
* **infra:** the repository keeps its own description until the owner picks the sentence ([25ea224](https://github.com/Esposter/Esposter/commit/25ea2241aebce868d3ae377cdc1e9469b54eb705))
* **shared:** takeOne types a typed array's read as its element, so the Windrise plants read their scatter points without a fallback ([76e3408](https://github.com/Esposter/Esposter/commit/76e3408aac6d7fb249148175bba6c67699096d5a))
* **shared:** takeOne's array signature takes an array-like, so a typed array reads as its element with no third, banned signature ([cf505fa](https://github.com/Esposter/Esposter/commit/cf505faa9669bf41ef2fc219f7752383d0137acc))
* **shared:** the panzoom types derive from their sources, and the sanitize allowance comments match the merge ([bcfa4fa](https://github.com/Esposter/Esposter/commit/bcfa4fa2cc59fb6d4266581496b22cbc30d88afb))
* **shared:** the sanitize allowance comment rewraps inside the print width ([c0a9974](https://github.com/Esposter/Esposter/commit/c0a9974a34d97039a9a5c7ebe0c0bbfae9b91838))

### Features

* **hosted-assets:** a preload takes an abort signal, so a cancelled download stops fetching and keeps what it finished ([2658f4f](https://github.com/Esposter/Esposter/commit/2658f4f020d38aa191713e64174da93fa427fe7f))
* **image-studio:** the route, its Labs entry and a worker that runs generateImage on three sessions ([65fb4e0](https://github.com/Esposter/Esposter/commit/65fb4e068abc180031b01ba30011b8804650ed6d))
* **infra:** the GitHub repository describes itself with the site's own sentence ([1d9546d](https://github.com/Esposter/Esposter/commit/1d9546d2f67f7799017270694f66f11552494b58))
* **lint:** sequential-loops/no-await-in-loop replaces the stock rule and reads a carried binding, a guarded exit and a retry try, so the directives for loops whose text shows their dependency are gone ([3a2f94f](https://github.com/Esposter/Esposter/commit/3a2f94f4eef8ecc4917239daf0f6b7259f1bb93b))
* **shared:** readHtmlText returns the text rich-text markup shows ([354b0f3](https://github.com/Esposter/Esposter/commit/354b0f3d52a23f1630f7f8cdf140b803e57b331c))

### Performance Improvements

* **shared:** the escape regex compiles once per entity table, not on every escaped value ([a66b4a1](https://github.com/Esposter/Esposter/commit/a66b4a1667e98d3b9e395827e8dbb86887fe6acb))

# [4.19.0](https://github.com/Esposter/Esposter/compare/v4.18.0...v4.19.0) (2026-11-27)

**Note:** Version bump only for package @esposter/shared

# [4.18.0](https://github.com/Esposter/Esposter/compare/v4.17.0...v4.18.0) (2026-11-27)

**Note:** Version bump only for package @esposter/shared

# [4.17.0](https://github.com/Esposter/Esposter/compare/v4.16.0...v4.17.0) (2026-11-25)

### Bug Fixes

* **build:** type-fest and vite list in dependencies where a published declaration names them ([ce870e0](https://github.com/Esposter/Esposter/commit/ce870e0ab8e7c8cc8e3ed6f88e2184928a9f3a00))
* **packages:** each fallback that becomes nothing names, beside it, why its failure is the expected answer ([0b2b0a2](https://github.com/Esposter/Esposter/commit/0b2b0a27a77d125cefcb25d32258be7d6c101e12))
* **shared:** checkIsLocalUrl and parseJsonPointer read an empty hash and root pointer by truthiness ([e1fe823](https://github.com/Esposter/Esposter/commit/e1fe82388b713f00fece343b3a2ddbf2e32c46b6))
* **shared:** the rewrapped panzoom, asset and advisory-watch comments read as their sentences, with no duplicated word and no mid-clause capital ([8456818](https://github.com/Esposter/Esposter/commit/8456818d4e9edadb262dd45b7440b2ef9f5c6bd3))

### Features

* **configuration:** a blank test on raw text is a lint error, and checkIsBlankText is its trimmed form ([40a5919](https://github.com/Esposter/Esposter/commit/40a59198f2f8e2f7044d4db3186c321a4e57718b))
* **oxlint:** the selector-ban lists move to TypeScript, each scoped to its own paths and discovered by the plugin ([d5054e3](https://github.com/Esposter/Esposter/commit/d5054e30e21912f7341c1ce25b50578c51d372e8))

# [4.16.0](https://github.com/Esposter/Esposter/compare/v4.15.0...v4.16.0) (2026-11-22)

### Performance Improvements

* **shared:** a text's UTF-8 byte length is counted by getUtf8ByteLength, and lint bans encoding only to count ([3f0f7a3](https://github.com/Esposter/Esposter/commit/3f0f7a3f958d4db681bd7571614ecae497dfc2ca))

# [4.15.0](https://github.com/Esposter/Esposter/compare/v4.14.0...v4.15.0) (2026-11-22)

### Bug Fixes

* **xml:** the XML writers escape with one XML escape that leaves a no-break space as itself ([e4dd503](https://github.com/Esposter/Esposter/commit/e4dd5039a680c98132955814234416069aed063f))

### Features

* **configuration:** an overload is banned outside a declaration file, class methods included ([3a0a846](https://github.com/Esposter/Esposter/commit/3a0a8462e121b64222d8be73b95deaca9beef8a8))

# [4.14.0](https://github.com/Esposter/Esposter/compare/v4.13.0...v4.14.0) (2026-11-21)

### Bug Fixes

* **deps:** the manifests that inline type-fest or vize record the versions the lockfile resolves, as the build writes them ([75c0941](https://github.com/Esposter/Esposter/commit/75c09411d50183d0936361726abad10eb721014e))
* **shared:** a presigned URL whose lifetime is not a number is refused, not signed ([3145e9a](https://github.com/Esposter/Esposter/commit/3145e9af471805603d5282609b6987d39b4607f0))
* **shared:** the webhook event list is the scripts' own Object.values over the shared value set, since only the scripts read it ([173dd95](https://github.com/Esposter/Esposter/commit/173dd9587b874ae1055646abbd4e4d705a676729))

### Features

* **shared:** an upgrade's database names the stores it holds when the upgrade opens ([91cbcd0](https://github.com/Esposter/Esposter/commit/91cbcd01cda2199d489ff6a9e3a54fe167e07e66))

# [4.13.0](https://github.com/Esposter/Esposter/compare/v4.12.0...v4.13.0) (2026-11-19)

### Bug Fixes

* **jobs:** the account sweep rewrites the ranking of each post whose like it erases ([5745a33](https://github.com/Esposter/Esposter/commit/5745a3311685ce6c59f831000977b75d5875fc6b))
* **scripts:** the R2 transport keeps sixteen requests in flight across every bucket, not a hundred ([7b50ad9](https://github.com/Esposter/Esposter/commit/7b50ad99aba7457e3af7c0857e02e8af9fb90f22))

# [4.12.0](https://github.com/Esposter/Esposter/compare/v4.11.0...v4.12.0) (2026-11-16)

### Bug Fixes

* CI's invariant suites follow the deleted message model and the popover rule ([f3d2b0d](https://github.com/Esposter/Esposter/commit/f3d2b0d44034f2b184ba5dd272f870cf0b48938b))
* CI's reds on the pagination push — codemod template types, a lone-consumer export and a count re-read ([7144205](https://github.com/Esposter/Esposter/commit/7144205e2e602c663f29522d5178f3afbb22597b))
* **notifications:** a message notification names its thread root by id ([136fd91](https://github.com/Esposter/Esposter/commit/136fd91ec3a9d46e4c1d67e18afa6f9faf9b5b50))
* **security:** bearer credentials are 256 random bits, never a uuid ([fa6283b](https://github.com/Esposter/Esposter/commit/fa6283ba5ea84687c1acb1484677aeed90542d4a))
* **shared:** a query pair with an empty name stays in the SigV4 canonical query, as the request sends it ([a4f5ef7](https://github.com/Esposter/Esposter/commit/a4f5ef7212b6cfb57f1b41d0b3ca37fc6bf5b2f3))
* **shared:** mergeObjectsStrict refuses a key any two of its sets share, in its type and at load ([8e37e34](https://github.com/Esposter/Esposter/commit/8e37e34d6a4799744675d83cfed380863bbaa181))
* **shared:** MergeObjectsStrict's types in the order the module sort asks ([673c64f](https://github.com/Esposter/Esposter/commit/673c64fe1f5a856eefdcb25ab1b257709e8a2664))
* **shared:** the intl constants carry explicit types, so isolated declarations build again ([740b9dc](https://github.com/Esposter/Esposter/commit/740b9dc84a0b2ef1ecf7043c6c7e050c2f39f011))
* **shared:** the secret token schema is typed as zod's base64url, not a string ([7a0111f](https://github.com/Esposter/Esposter/commit/7a0111fefcd84c156b85842fb42c8fbf519eb392))

### Features

* **deps:** uuid's v7 is the one id generator ([dace175](https://github.com/Esposter/Esposter/commit/dace175acce9970f90967fcb4af1f940f90922f2))
* **jobs:** publish to live subscriptions through the server object ([1ab4865](https://github.com/Esposter/Esposter/commit/1ab4865550f9fad1f3e47e9849628cbeabc22ab0))
* **jobs:** scheduled jobs on a Scheduler object, not Service Bus ([ea4fc91](https://github.com/Esposter/Esposter/commit/ea4fc91fe343ce5181f4cff447a4b2e08c5b9ce0))
* **realtime:** the room object's message, reaction and RPC contracts, and the search expression is shared ([30a8923](https://github.com/Esposter/Esposter/commit/30a8923689eb2e4bef345b79f143c64416f6b45f))
* **shared:** SigV4 signing absorbs aws4fetch, and the UnoCSS glob test and its tinyglobby go ([c221ee9](https://github.com/Esposter/Esposter/commit/c221ee9dccf568404e8ca934b1a5e3784ce8ae9f)), closes [#39](https://github.com/Esposter/Esposter/issues/39) [#55](https://github.com/Esposter/Esposter/issues/55) [#36](https://github.com/Esposter/Esposter/issues/36) [#73](https://github.com/Esposter/Esposter/issues/73) [#52](https://github.com/Esposter/Esposter/issues/52)
* **webhooks:** a webhook's credential is stored as its hash and shown once ([188c260](https://github.com/Esposter/Esposter/commit/188c260f03fff5ca442c310d75cd2c9ae1b5fd9c))

# [4.11.0](https://github.com/Esposter/Esposter/compare/v4.10.1...v4.11.0) (2026-11-14)

**Note:** Version bump only for package @esposter/shared

## [4.10.1](https://github.com/Esposter/Esposter/compare/v4.10.0...v4.10.1) (2026-11-13)

**Note:** Version bump only for package @esposter/shared

# [4.10.0](https://github.com/Esposter/Esposter/compare/v4.9.0...v4.10.0) (2026-11-12)

**Note:** Version bump only for package @esposter/shared

# [4.9.0](https://github.com/Esposter/Esposter/compare/v4.8.0...v4.9.0) (2026-11-11)

### Bug Fixes

* review findings: private manifests carry no keywords and a test says so, the keyword lists drop a term the package does not use and gain h3 and one table-storage spelling, the homepage link has one source, and the skill keeps only the judgement the test cannot hold ([4dc8ba8](https://github.com/Esposter/Esposter/commit/4dc8ba82615a6ae39596866b4075a88e48039628))
* review findings: the haiku gate refuses a quoted property reaching the agent or a constructor and the global alias, ZERO_UUID sits with the other uuid constants, the cache pattern base is an enum, and the docs and skills state the strict v4 plan as planned ([ccfaf0f](https://github.com/Esposter/Esposter/commit/ccfaf0f1d91365fa0d51f9eb811f4ef00b942356))
* the seed and the session route refuse a remote database or an off-machine host however it is spelled, the seed refuses the owner's default emulator by flag or port, a table client allows plaintext only to loopback, and the friendship id has one implementation ([4ea3a4d](https://github.com/Esposter/Esposter/commit/4ea3a4d3bc188dc115474c85b1a404739951348d))

### Features

* a driven browser signs in through a development-only session route and reads a seeded dataset in a database and emulator of its own ([b4aad64](https://github.com/Esposter/Esposter/commit/b4aad647fae3254906a64c7510a396cf27b49651))
* every published package names what it is, what it plugs into and what it solves in five to ten keywords, a test holds their shape and the links the generator writes, and the generator no longer seeds typescript ([ca3fcd3](https://github.com/Esposter/Esposter/commit/ca3fcd3aeb7a16cfb97ef7e4b16cf4d03ec6a333))

# [4.8.0](https://github.com/Esposter/Esposter/compare/v4.7.0...v4.8.0) (2026-11-10)

### Features

* **env:** each app declares its environment once and checks it at start ([8fff393](https://github.com/Esposter/Esposter/commit/8fff393088e145b33ec25c2f929a01446b5bb700))

# [4.7.0](https://github.com/Esposter/Esposter/compare/v4.6.0...v4.7.0) (2026-11-08)

**Note:** Version bump only for package @esposter/shared

# [4.6.0](https://github.com/Esposter/Esposter/compare/v4.5.0...v4.6.0) (2026-11-07)

**Note:** Version bump only for package @esposter/shared

# [4.5.0](https://github.com/Esposter/Esposter/compare/v4.4.0...v4.5.0) (2026-11-05)

### Bug Fixes

* **db:** a blob deletion wave rethrows every failure, not only the first ([57adced](https://github.com/Esposter/Esposter/commit/57adcedaf40b714697b7355f789b9891dc5c6acb))
* **lint:** the workspace lint reds clear, with the boolean checks named check*, the pdf test helpers at module scope and the polling in the console test replaced ([9d0acf1](https://github.com/Esposter/Esposter/commit/9d0acf16c78727dfa15cbf50b0ba921d944cbd78))
* **shared:** a destroyed panzoom sends no event, even from a listener that destroys it mid-change ([a6181f2](https://github.com/Esposter/Esposter/commit/a6181f2f28cbc6a670d2d36a4b86f1f613180be4))
* **shared:** a destroyed panzoom writes nothing and sends panzoomend last ([40b4110](https://github.com/Esposter/Esposter/commit/40b4110333fcfecfdd0a9a55a518a871770eaf98))
* **shared:** a panzoom inside a shadow root from another window resolves to the host ([f26e180](https://github.com/Esposter/Esposter/commit/f26e180e1069df487d99bcbc41991fe212d6c49e))
* **shared:** a panzoom's resetStyle leaves the transform origin at the centre ([93538ad](https://github.com/Esposter/Esposter/commit/93538ad0d4cd93bace7967b1372c54849e59a805))
* **shared:** a wheel event a refused zoom leaves is not default-prevented ([277cf31](https://github.com/Esposter/Esposter/commit/277cf316cd7c5a25cbeeffcbd2584e6548d59f2b))
* **shared:** containment ignores a zero side, caps inside at the minimum, and rounds before it contains ([44d820a](https://github.com/Esposter/Esposter/commit/44d820a292866e62fae70e4674ec3e0e82da7bdc))
* **shared:** now reads the platform clock, so any worker can evaluate the shared barrel, and the service worker's evaluation is tested instead of linted ([b7242c7](https://github.com/Esposter/Esposter/commit/b7242c732c763f1d607f552c3cf218b7002eaebb))
* **shared:** one pinch frame over the pointer map, one zoom step for in and out, one inset read per side ([85981c5](https://github.com/Esposter/Esposter/commit/85981c5decc921f87cea20ad6bbf6e5cb74434ba))
* **shared:** only a primary-button release arms the click swallower, and a press clears it ([43edfbc](https://github.com/Esposter/Esposter/commit/43edfbc1c1f3c324310c13a4f29010d4dfa5c1f6))
* **shared:** remove the origin option, since the element's centre is the origin every measure assumes ([f0813e4](https://github.com/Esposter/Esposter/commit/f0813e447f188ff16d8de7c123a372592acef4be))
* **shared:** setOptions with a new canvas moves the listeners and the cursor to the new target ([67c3b77](https://github.com/Esposter/Esposter/commit/67c3b77d279b50db51c78ee9b52f9019a70cda3c))
* **shared:** settleAll refuses a concurrency limit that is not a whole number of at least one ([9599b67](https://github.com/Esposter/Esposter/commit/9599b67e49e603976a4b6829c794df5a903fb7ae))
* **shared:** the gesture comment states the threshold a pinch's remaining pointer is gated by ([e95f2dd](https://github.com/Esposter/Esposter/commit/e95f2ddb2525782493902b34c683eddbc7890bdd))
* **shared:** two fingers on one point start no pinch, so the scale never divides by zero ([5cfad46](https://github.com/Esposter/Esposter/commit/5cfad46b63ccacdbcfe60825c5838ad3562346e8))

### Features

* **shared:** the panzoom calls that move an element are the state, the styles and the methods, each written through the core ([54310de](https://github.com/Esposter/Esposter/commit/54310ded35c9c69d15540914493e382909b4f1f6))
* **shared:** the panzoom core clamps scale and pan under containment, and computes the focal pan and the zoom steps ([68125ce](https://github.com/Esposter/Esposter/commit/68125cec26b2997c4dd9aebbe8d038b278c4e24a))
* **shared:** the panzoom core fits, covers and centres the element, scales pinches and wheel steps proportionally, and holds the tracker's rows as tests ([ac20fa2](https://github.com/Esposter/Esposter/commit/ac20fa2364c9ef216ce270441dbb8556e2f86433))
* **shared:** the panzoom events and the inline style record are the shell's, each event carries the values after its change ([dffd7d7](https://github.com/Esposter/Esposter/commit/dffd7d70ac1be0d525a6289c1c5769f10f233679))
* **shared:** the panzoom gestures and createPanzoom are the instance a caller holds, with pointer capture, a drag threshold, a filter and a click swallowed after a drag ([22402e7](https://github.com/Esposter/Esposter/commit/22402e79c20b109e0e359023babe3c87efe20e22)), closes [#441](https://github.com/Esposter/Esposter/issues/441) [#452](https://github.com/Esposter/Esposter/issues/452) [#674](https://github.com/Esposter/Esposter/issues/674) [#129](https://github.com/Esposter/Esposter/issues/129) [#197](https://github.com/Esposter/Esposter/issues/197) [#609](https://github.com/Esposter/Esposter/issues/609) [#546](https://github.com/Esposter/Esposter/issues/546) [#63](https://github.com/Esposter/Esposter/issues/63) [#643](https://github.com/Esposter/Esposter/issues/643) [#671](https://github.com/Esposter/Esposter/issues/671) [#683](https://github.com/Esposter/Esposter/issues/683) [#654](https://github.com/Esposter/Esposter/issues/654) [#651](https://github.com/Esposter/Esposter/issues/651) [#652](https://github.com/Esposter/Esposter/issues/652) [#474](https://github.com/Esposter/Esposter/issues/474) [#693](https://github.com/Esposter/Esposter/issues/693) [#646](https://github.com/Esposter/Esposter/issues/646) [#697](https://github.com/Esposter/Esposter/issues/697) [#627](https://github.com/Esposter/Esposter/issues/627)
* **shared:** the panzoom measure reads the element and its parent once, and the parent resolves through a shadow root ([cda80e3](https://github.com/Esposter/Esposter/commit/cda80e3eeff9846988c5e2dec7822046b97a0ebd))
* **shared:** the panzoom models and default options are declared, with the element's measure as one model ([3cd8d7a](https://github.com/Esposter/Esposter/commit/3cd8d7aba1623f6a567341b75b2253b6b222f51c))
* **shared:** the panzoom models take automatic containment, the wheel and start-scale options, the fit and no unused event enum ([62649c4](https://github.com/Esposter/Esposter/commit/62649c4d1e387d87e68e2424cfe525db0589bd8c))
* **zod:** a record is capped by its entry count, and the request-bounds guard reads the cap ([f386ee8](https://github.com/Esposter/Esposter/commit/f386ee8bdc9f11fc7ddfaed809818be78c6f710c))

# [4.4.0](https://github.com/Esposter/Esposter/compare/v4.3.3...v4.4.0) (2026-10-30)

### Bug Fixes

* **lint:** the findings the eight lint buckets could fix, with the rest left for their own decisions ([360085e](https://github.com/Esposter/Esposter/commit/360085e05db2e249b54851ffdba67556be107ebd))
* **lint:** the oxlint directives that suppress nothing are removed, and the unused DateToken import goes with them ([407e7cf](https://github.com/Esposter/Esposter/commit/407e7cf15219405110efdd0c977bb30cb1db1644))
* **lint:** the scripts, functions and shared packages' findings are fixed, or kept with the constraint that holds ([def559c](https://github.com/Esposter/Esposter/commit/def559c12d5dfe372710fce37138f4d50da71b4b))
* **post:** read counts back after an edit and a rejected delete, and prune tests that re-proved a primitive ([5a85dd7](https://github.com/Esposter/Esposter/commit/5a85dd733418fbf6f72e8be5b21d59bb4628cf84))
* **shared:** a caller's sanitizer attributes add to a kit tag's list instead of replacing it ([87fe6db](https://github.com/Esposter/Esposter/commit/87fe6db69728fcc0861761d9fadf5311f09c41f2))
* **shared:** the advisory watch pins the three DOMPurify advisories and moves to 2026-10-23 ([a57edc4](https://github.com/Esposter/Esposter/commit/a57edc45c8236208fb1dcefdce93b6bc091c7116))

### Features

* **note:** a published note shows only images from resource storage, and the sanitiser takes a caller's source rule ([e72d572](https://github.com/Esposter/Esposter/commit/e72d572e485ac87c2687168fe2b66c87ac01db01))

## [4.3.3](https://github.com/Esposter/Esposter/compare/v4.3.2...v4.3.3) (2026-10-22)

**Note:** Version bump only for package @esposter/shared

## [4.3.2](https://github.com/Esposter/Esposter/compare/v4.3.1...v4.3.2) (2026-10-21)

**Note:** Version bump only for package @esposter/shared

## [4.3.1](https://github.com/Esposter/Esposter/compare/v4.3.0...v4.3.1) (2026-10-21)

**Note:** Version bump only for package @esposter/shared

# [4.3.0](https://github.com/Esposter/Esposter/compare/v4.2.0...v4.3.0) (2026-10-21)

### Bug Fixes

* **ci:** lint order, the boolean check name and the shared size snapshot ([f1a07a4](https://github.com/Esposter/Esposter/commit/f1a07a4647bd880d28d3204d44de0c20f9b217cf))
* **genshin-world:** a held mail is kept once per delivery, so a birthday mail delivered again is kept beside its claimed copy ([feea138](https://github.com/Esposter/Esposter/commit/feea1381d809d6dfe0259da6b40614dcef3c2ff1))
* **packages:** the absorbed packages typecheck and lint clean ([7483a70](https://github.com/Esposter/Esposter/commit/7483a70c65b614ed0a8c43f2e3180215c9c246e2))
* **shared:** a meta refresh's content is dropped, and three new sanitize-html advisories are pinned ([2b8c2a2](https://github.com/Esposter/Esposter/commit/2b8c2a2af3b98a56963fc65cae0a62059d2d4504))
* **shared:** a move from a missing key throws even when it moves onto itself ([27d671c](https://github.com/Esposter/Esposter/commit/27d671c9c6a28b0a3ed00b3cab468cb181be263f))
* **shared:** an upgrade failure is logged once, with its own message ([fb7bf88](https://github.com/Esposter/Esposter/commit/fb7bf88c04de47595e7738c81a4648ec2096941c))
* **shared:** name the meta refresh check as a check, as the naming rule requires ([4ae2278](https://github.com/Esposter/Esposter/commit/4ae22783297acd23e8f9975ce8a02b70eb735905))
* **shared:** the JSON Patch schemas stay in the app beside their consumers ([5ebdf66](https://github.com/Esposter/Esposter/commit/5ebdf6680cc996b92e84524778e79a8e83bdf390))
* **shared:** the log gamma of infinity is infinite, as the gamma function is ([fb8c88e](https://github.com/Esposter/Esposter/commit/fb8c88ece38da15f02a65a29912c4e62f0e15d46))
* **shared:** the upgrade logging rules join the IndexedDB capability, and its tests pass lint ([2756d0d](https://github.com/Esposter/Esposter/commit/2756d0da6132325e995efb4cf4b048d8abc3b56f))
* **vue-pdfjs-headless:** a canvas swapped in at the same width is drawn, and the viewer's own listeners go with it ([bae1073](https://github.com/Esposter/Esposter/commit/bae1073e4899ff6529154662c334bfd556234865))
* **web:** the last lint reds outside the PDF tests ([6b145d5](https://github.com/Esposter/Esposter/commit/6b145d5bca37eeea623de07e740dd83e0a3eb4f8))

### Features

* **shared:** a math expression parser and evaluator held to parity with mathjs's recorded answers ([fd513ff](https://github.com/Esposter/Esposter/commit/fd513ff337c557fec8c0c7cfa367aaf96fd261bd)), closes [#3563](https://github.com/Esposter/Esposter/issues/3563) [#2851](https://github.com/Esposter/Esposter/issues/2851) [#3282](https://github.com/Esposter/Esposter/issues/3282) [#204](https://github.com/Esposter/Esposter/issues/204) [#513](https://github.com/Esposter/Esposter/issues/513) [#2936](https://github.com/Esposter/Esposter/issues/2936) [#2374](https://github.com/Esposter/Esposter/issues/2374) [#3421](https://github.com/Esposter/Esposter/issues/3421) [#2483](https://github.com/Esposter/Esposter/issues/2483) [#2464](https://github.com/Esposter/Esposter/issues/2464) [#2967](https://github.com/Esposter/Esposter/issues/2967) [#2011](https://github.com/Esposter/Esposter/issues/2011)
* **shared:** takeRandom draws an even entry from a list by a random source ([b618a66](https://github.com/Esposter/Esposter/commit/b618a6621bf156bb5d65accc27ebfca2a1ae6fb3))
* **web:** mount ApexCharts in the app's own chart component ([aad94bb](https://github.com/Esposter/Esposter/commit/aad94bbbb334fa8cf849fe3333dbc699601356c6))

# [4.2.0](https://github.com/Esposter/Esposter/compare/v4.1.2...v4.2.0) (2026-10-14)

**Note:** Version bump only for package @esposter/shared

## [4.1.2](https://github.com/Esposter/Esposter/compare/v4.1.1...v4.1.2) (2026-10-14)

**Note:** Version bump only for package @esposter/shared

## [4.1.1](https://github.com/Esposter/Esposter/compare/v4.1.0...v4.1.1) (2026-10-14)

**Note:** Version bump only for package @esposter/shared

# [4.1.0](https://github.com/Esposter/Esposter/compare/v4.0.0...v4.1.0) (2026-10-13)

### Bug Fixes

* **configuration:** a type bench is no source, so the barrel and the declaration build leave it out, and @esposter/shared stops publishing its benches ([1f621b0](https://github.com/Esposter/Esposter/commit/1f621b07850e7eacd30a7581a8f7f31a8680af25))
* **nuxt-security-module:** module.ts loads natively without an enum, so Nuxt stops falling back to jiti ([6d0f07e](https://github.com/Esposter/Esposter/commit/6d0f07e2b193ea8ebd4c0c15cb52a25845609c81))
* **shared:** a style's !important declaration keeps its value over a later normal one of its property ([c07a0cb](https://github.com/Esposter/Esposter/commit/c07a0cbe3c15e4e771016328d19b05519d26aad3))
* **shared:** an upgrade's done is made before its callback runs, so a read after the transaction settles still settles ([93be592](https://github.com/Esposter/Esposter/commit/93be592800c900eb2f704902ce003ca85c14c1c6))
* **shared:** checkIsDeepEqual compares prototypes, shared buffers by their bytes, and blobs by identity ([6dd3589](https://github.com/Esposter/Esposter/commit/6dd358971902253b9f8bb03d031339c17e561cb9))
* **shared:** DeepOmit keeps Blob by reference and an open object type as it is ([f753a31](https://github.com/Esposter/Esposter/commit/f753a310640b5dab4e2e7f7ed0238559a7086f04))
* **shared:** DeepOmit walks an all-optional object instead of keeping it ([d6d6302](https://github.com/Esposter/Esposter/commit/d6d63021856d21544d2cb4bb5662be704825e951))
* **shared:** Operation and MentionType are enums again, the erasable-only Nuxt module base is gone ([6f6e834](https://github.com/Esposter/Esposter/commit/6f6e8341b26388d42b6105f602970a442dbf37b6))
* the reds CI's next run found, the lint, the docs, the graph and the Functions bundle ([56d625b](https://github.com/Esposter/Esposter/commit/56d625b33ea7c02f128f22f414751d83b9ec4aa3))

### Features

* **db:** the game data's storage primitives, a compressed JSON object written create-only or conditionally, and listed blobs ([d7c34e2](https://github.com/Esposter/Esposter/commit/d7c34e24f73d80f126aaff5e1037fbabd1f6b15f))
* **esbabbler:** text spoilers, ||text|| and /spoiler hide text behind a click-to-reveal bar ([bb8f90a](https://github.com/Esposter/Esposter/commit/bb8f90aafbbfaf4048a5c03a1fb7632147bd2c05))
* **scripts:** pnpm bench:types counts each type bench's cases in the repo's own compiler ([9a14d5c](https://github.com/Esposter/Esposter/commit/9a14d5c953a3f52b27da3fab302b40f6bf85e801))
* **shared:** a typed event emitter over an event map replaces eventemitter3's surface the app uses ([e94b3e2](https://github.com/Esposter/Esposter/commit/e94b3e2e19973f98dd8ce967db10e439903f921e))
* **shared:** checkIsDeepEqual replaces fast-deep-equal with the ES6 cases in one build ([468322c](https://github.com/Esposter/Esposter/commit/468322c4ea7223db3f395b37ed38ef74e09b3e69))
* **shared:** dedent is absorbed into @esposter/shared, its escapes cooked on static text only ([e2bcc12](https://github.com/Esposter/Esposter/commit/e2bcc12bfbceb56ef9fd635bd0cea71b543e235a)), closes [#34](https://github.com/Esposter/Esposter/issues/34) [#90](https://github.com/Esposter/Esposter/issues/90) [#95](https://github.com/Esposter/Esposter/issues/95) [#109](https://github.com/Esposter/Esposter/issues/109) [#110](https://github.com/Esposter/Esposter/issues/110) [#112](https://github.com/Esposter/Esposter/issues/112) [#113](https://github.com/Esposter/Esposter/issues/113)
* **shared:** extension and media type lookup is ours, over mime-db ([a514ad8](https://github.com/Esposter/Esposter/commit/a514ad89bf12b777aa3cd7faf87002bbe75c99b6))
* **shared:** omitDeep replaces lodash-omitdeep, and DeepOmit keeps readonly arrays, tuples and built-ins ([cddc7ca](https://github.com/Esposter/Esposter/commit/cddc7cac0f82462cbe6e40edca444902cf3418c1))
* **shared:** sanitize HTML on parse5 under a policy of our own ([c809c61](https://github.com/Esposter/Esposter/commit/c809c61016111677af5b69806b1abed74e4a0fcb))
* **shared:** the profanity check is ours, an English word list and a whole-word matcher absorbed from @2toad/profanity ([ef476ed](https://github.com/Esposter/Esposter/commit/ef476ed725bd21d86d4cd6a8b54fcf53fda37150))

# [4.0.0](https://github.com/Esposter/Esposter/compare/v3.9.0...v4.0.0) (2026-10-06)

**Note:** Version bump only for package @esposter/shared

# [3.9.0](https://github.com/Esposter/Esposter/compare/v3.8.1...v3.9.0) (2026-10-01)

**Note:** Version bump only for package @esposter/shared

## [3.8.1](https://github.com/Esposter/Esposter/compare/v3.8.0...v3.8.1) (2026-09-30)

**Note:** Version bump only for package @esposter/shared

# [3.8.0](https://github.com/Esposter/Esposter/compare/v3.7.0...v3.8.0) (2026-09-30)

### Features

* **genshin:** the login screen's flight and door, and genshin-ui for the game's interface ([b53f509](https://github.com/Esposter/Esposter/commit/b53f509c9dc04833338c71cd30206704d68f8bc5))
* **oxlint:** a route is spelled through RoutePath everywhere ([6486d60](https://github.com/Esposter/Esposter/commit/6486d60c2d2591cc9c7e309a00d4081ac0926dee))

# [3.7.0](https://github.com/Esposter/Esposter/compare/v3.6.0...v3.7.0) (2026-09-29)

**Note:** Version bump only for package @esposter/shared

# [3.6.0](https://github.com/Esposter/Esposter/compare/v3.5.1...v3.6.0) (2026-09-29)

### Bug Fixes

* **ci:** repair main — shared types size snapshot ([aa3294b](https://github.com/Esposter/Esposter/commit/aa3294bce91a29607021136ad57fcf27d0213a44))
* **ci:** repair main — sort-union-types in shared and its types size snapshot ([fa80b30](https://github.com/Esposter/Esposter/commit/fa80b305da2bb30caba8bc81d4cb8480249efa39))
* **ci:** repair main — the supporters snapshot and two size snapshots ([cbdcfe9](https://github.com/Esposter/Esposter/commit/cbdcfe903ec1f88d2bfe013e3e00855e880fb175))
* clear the trpc-nuxt-module absorption's lint reds and move getSynchronizedFunction into @esposter/shared ([95c9123](https://github.com/Esposter/Esposter/commit/95c91230172ebd1038d213494f52022d955ab6db))
* **lint:** keep no-generated-empty-object-type on for type tests ([8dee481](https://github.com/Esposter/Esposter/commit/8dee4814f573259db7240869c3a3a06199577465))
* **lint:** meet oxlint 1.86's no-generated-empty-object-type ([b91a5f4](https://github.com/Esposter/Esposter/commit/b91a5f46ff64e4f4712ef85be619a01e27a291b5))
* **lint:** turn on no-empty-object-type, no-unsafe-function-type and require-module-specifiers ([d2121d1](https://github.com/Esposter/Esposter/commit/d2121d12049c9b8cc7325505cb18b5fe6f41fe3f))
* repair main's red coverage — Teyvat prose runs and two size snapshots ([a49a373](https://github.com/Esposter/Esposter/commit/a49a3733370742f397d1ecad91c549b228472f83))
* **shared:** count a class as a function in the type utilities ([240d518](https://github.com/Esposter/Esposter/commit/240d5180197d4c60a05112e485d9202579af04df))

### Features

* **web:** show the agent console as Genshin at /genshin, and make Teyvat its world ([8b5c1bf](https://github.com/Esposter/Esposter/commit/8b5c1bfaa7bae8171d46950dd5e4530edb2d1bda))

## [3.5.1](https://github.com/Esposter/Esposter/compare/v3.5.0...v3.5.1) (2026-09-28)

**Note:** Version bump only for package @esposter/shared

# [3.5.0](https://github.com/Esposter/Esposter/compare/v3.4.0...v3.5.0) (2026-09-28)

### Bug Fixes

* main's red checks after the develop release ([7978da1](https://github.com/Esposter/Esposter/commit/7978da195a35c9ec60e4d7a99871a20e08b535af))
* main's red coverage shards after the merge ([eb9843f](https://github.com/Esposter/Esposter/commit/eb9843fdafe2de08a889481ddeefda07ca90b82d))
* **shared:** a sanitized table keeps only the layout the sanitizer writes onto it ([991450f](https://github.com/Esposter/Esposter/commit/991450fff6368a31ba556bb0da8d1c8232783ccf))
* **shared:** every link in rich text opens a new tab with no opener handle back to the reader's ([8d91d0c](https://github.com/Esposter/Esposter/commit/8d91d0c3b8d639ce95d21fe03dfbd2d93e03af04))
* **shared:** links rendered from agent markdown keep their address and open a new tab ([944e0e3](https://github.com/Esposter/Esposter/commit/944e0e34965c1fdac1b52483cfdd57d6cbf9c4d8))
* **shared:** rich text keeps only the classes the editor writes ([000de85](https://github.com/Esposter/Esposter/commit/000de85ae497580be048ce10c137d3a01995888c))

### Features

* **lint:** the product's name is written once, as SITE_NAME, and derived wherever a value needs it ([45d2a79](https://github.com/Esposter/Esposter/commit/45d2a79e7e32c5569d1327c5bfc5de9e951651dc))
* **resource:** a Note writes checkbox task lists, ticked in the editor and drawn read-only when published ([5ac2d3a](https://github.com/Esposter/Esposter/commit/5ac2d3aa749d4f6dfa950f18f403e0719e2e3d5a))

# [3.4.0](https://github.com/Esposter/Esposter/compare/v3.3.0...v3.4.0) (2026-09-26)

**Note:** Version bump only for package @esposter/shared

# [3.3.0](https://github.com/Esposter/Esposter/compare/v3.2.0...v3.3.0) (2026-09-26)

### Bug Fixes

* **agent-console:** repair main's reds — the host package the queue rewrite dropped, restored with the fixes it already had ([6f6868b](https://github.com/Esposter/Esposter/commit/6f6868b98eb0192b45af12a9744f21d668f6cc22))
* **ci:** repair the red coverage shards on main ([4c0ddf6](https://github.com/Esposter/Esposter/commit/4c0ddf6c4beba96b52deeca564293763cdc80270))
* main goes green — a typecheck, two lint reds, four failing tests and two size snapshots ([d3ad39f](https://github.com/Esposter/Esposter/commit/d3ad39fd18fcd6b69cb10dd3733c90afaff5694a))
* **repair:** the size snapshots, the collector's commands and the docs the release left stale ([4ed8a23](https://github.com/Esposter/Esposter/commit/4ed8a2331995db78e43cd1e3e4c393a2e9db2fd3))
* **shared:** withFinalizer keeps the callback's error when its finalizer also fails, as withFinalizerAsync does ([f0bac96](https://github.com/Esposter/Esposter/commit/f0bac96c65c7cea531ec2bc1e3c90f486f90f43e))

### Features

* **azure-mock:** an unreproduced member throws a NotImplementedError naming itself, and no-bare-error loses its last path exemptions ([d0ad034](https://github.com/Esposter/Esposter/commit/d0ad034796ab05467980c0bb066f96bbf4cae434))
* **db:** store every JSON blob through one compressed writer and reader ([488919d](https://github.com/Esposter/Esposter/commit/488919d9f6ec3f2c7d2343944f35ff31b0faa524))
* **lint:** a double cast through unknown in source is a lint error ([ebe50df](https://github.com/Esposter/Esposter/commit/ebe50df4ef7d94392458026cabc273ba2933e1ec))
* **lint:** a typed date in a suite is a lint error, and the two that existed move to the epoch's own day ([cdcfcd9](https://github.com/Esposter/Esposter/commit/cdcfcd927c5f2a9822f5bcd9c14bb31e002107d5))
* **lint:** every disable directive states its reason, held by a rule in each linter ([c1ddb8c](https://github.com/Esposter/Esposter/commit/c1ddb8ca2a6471e645345a6f7df1379b95d1d2ff))
* **lint:** wrapping with neverthrow's own constructors is a lint error ([98327c8](https://github.com/Esposter/Esposter/commit/98327c814481345e6b6af31cc57f8a53e88cb076))
* **resource:** store every working copy as a zstd frame ([dfa4be4](https://github.com/Esposter/Esposter/commit/dfa4be418e309f0bf83dbab31cbd57714f908327))

### Performance Improvements

* every awaiting loop overlaps its work or states the shape that keeps it sequential, held by no-await-in-loop ([97c5194](https://github.com/Esposter/Esposter/commit/97c519469ec01364fcd43512096892b67d305461))

# [3.2.0](https://github.com/Esposter/Esposter/compare/v3.0.0...v3.2.0) (2026-09-17)

### Bug Fixes

* **ci:** the key files table names only commands that exist, and two size snapshots read their built bytes ([f1464d8](https://github.com/Esposter/Esposter/commit/f1464d881fc5d47bb247d8da838781d487bae004))
* **shared:** the metadata mixin follows its type's rename ([f0c8a34](https://github.com/Esposter/Esposter/commit/f0c8a34c12e2407eed20bad0e94df89bc92d42d2))
* snapshots ([23fe39b](https://github.com/Esposter/Esposter/commit/23fe39b5ea8f2076d4261736acd106eb50518dc7))

### Features

* **styling:** every rule a program can decide about a template is a test, a blocklist entry or a selector ([53875e5](https://github.com/Esposter/Esposter/commit/53875e570ba5c59af48c876b6767acf8a8798dcb))
* **sweeps:** the ≥2-consumers rule is enforced — every single-consumer export of packages/shared moves beside its consumer ([5455ae8](https://github.com/Esposter/Esposter/commit/5455ae858d0c1fdad6457e771feab47e2442d61a))

# [3.1.0](https://github.com/Esposter/Esposter/compare/v3.0.0...v3.1.0) (2026-09-17)

### Bug Fixes

* **ci:** the key files table names only commands that exist, and two size snapshots read their built bytes ([f1464d8](https://github.com/Esposter/Esposter/commit/f1464d881fc5d47bb247d8da838781d487bae004))
* **shared:** the metadata mixin follows its type's rename ([f0c8a34](https://github.com/Esposter/Esposter/commit/f0c8a34c12e2407eed20bad0e94df89bc92d42d2))
* snapshots ([23fe39b](https://github.com/Esposter/Esposter/commit/23fe39b5ea8f2076d4261736acd106eb50518dc7))

### Features

* **styling:** every rule a program can decide about a template is a test, a blocklist entry or a selector ([53875e5](https://github.com/Esposter/Esposter/commit/53875e570ba5c59af48c876b6767acf8a8798dcb))
* **sweeps:** the ≥2-consumers rule is enforced — every single-consumer export of packages/shared moves beside its consumer ([5455ae8](https://github.com/Esposter/Esposter/commit/5455ae858d0c1fdad6457e771feab47e2442d61a))

# [3.0.0](https://github.com/Esposter/Esposter/compare/v2.40.0...v3.0.0) (2026-09-12)

**Note:** Version bump only for package @esposter/shared

# [2.40.0](https://github.com/Esposter/Esposter/compare/v2.39.0...v2.40.0) (2026-09-10)

**Note:** Version bump only for package @esposter/shared

# [2.39.0](https://github.com/Esposter/Esposter/compare/v2.38.1...v2.39.0) (2026-09-04)

### Bug Fixes

* **ci:** the import order and the three size snapshots catch up with develop ([0cc14ea](https://github.com/Esposter/Esposter/commit/0cc14ea68b9c2a7a7ea1a1e37744fff2bcad19b7))
* **ci:** unbreak the function deploy pnpm 12 broke, and pin the rule ([6c874d2](https://github.com/Esposter/Esposter/commit/6c874d274abeab8072e782838c709f9db86bff7f))
* **platform:** an exhaustive switch proves its assignment again ([74bad7e](https://github.com/Esposter/Esposter/commit/74bad7e656bf26251d7afa703494cd83c1027e7e))
* **shared:** keep the takeOne default an overload makes optional ([89fb9e8](https://github.com/Esposter/Esposter/commit/89fb9e851767f96917126da1304e43972e76554b))
* **shared:** uniqueness without a key is closed to object schemas ([778e0b8](https://github.com/Esposter/Esposter/commit/778e0b8f5af9c76225307509b30bb54292bbb989))

### Features

* **date:** Temporal answers the date questions, and the repo owns the two it cannot ([e298795](https://github.com/Esposter/Esposter/commit/e2987953a4dab58b3a89a758c1d431a9c33a1195))

### Performance Improvements

* **platform:** the build generates its own barrel, and skips it when it can ([696835c](https://github.com/Esposter/Esposter/commit/696835c457837d8737b8cd09b940dc97577cfc24))

## [2.38.1](https://github.com/Esposter/Esposter/compare/v2.38.0...v2.38.1) (2026-08-23)

**Note:** Version bump only for package @esposter/shared

# [2.38.0](https://github.com/Esposter/Esposter/compare/v2.37.2...v2.38.0) (2026-08-23)

### Bug Fixes

* **message:** keep drafts and thread replies that a race would drop ([f460e0c](https://github.com/Esposter/Esposter/commit/f460e0cea54e160efb7d4ca48dfc385ebb10bf8b))
* **store:** name the partition for the last four ambient writes ([7ea7b8c](https://github.com/Esposter/Esposter/commit/7ea7b8c26d254b8371337f4236d85e40ed3d0fe0))

### Features

* **esbabbler:** make a thread a place you work in ([ee35826](https://github.com/Esposter/Esposter/commit/ee3582692730b4806a2453d5cea8523201cf4ecd))
* **esbabbler:** per-room custom emoji ([350c183](https://github.com/Esposter/Esposter/commit/350c18335ae63516a2aa259de1a369481aaf1077))
* **lint:** ban try/catch and .then, and stop restating what oxlint enforces ([5263dd3](https://github.com/Esposter/Esposter/commit/5263dd373647adeb3dc1c03290bf24b731db31fd))

## [2.37.2](https://github.com/Esposter/Esposter/compare/v2.37.1...v2.37.2) (2026-08-14)

**Note:** Version bump only for package @esposter/shared

## [2.37.1](https://github.com/Esposter/Esposter/compare/v2.37.0...v2.37.1) (2026-08-14)

**Note:** Version bump only for package @esposter/shared

# [2.37.0](https://github.com/Esposter/Esposter/compare/v2.36.0...v2.37.0) (2026-08-14)

### Bug Fixes

* **build:** stop the shared build preset from squatting on configuration's own build config ([7926319](https://github.com/Esposter/Esposter/commit/792631944592810a2a60eb24184fdd0c3de45555))
* **platform:** close the storage-quota review findings ([bb01ac6](https://github.com/Esposter/Esposter/commit/bb01ac6a74405af5d71debd46b7a30b5f811c1a2))
* **shared:** drop the stray quote truncate appended to every push notification ([85f8af0](https://github.com/Esposter/Esposter/commit/85f8af0cfe19f1dc10c3aca5382adcaf5ba01084))
* **shared:** rewrite jsonDateParse's reviver as guard clauses ([cd922c9](https://github.com/Esposter/Esposter/commit/cd922c90dbc70cd4aace6b4cb9c8dc762ef92943))
* test renames ([c106891](https://github.com/Esposter/Esposter/commit/c1068915c3c9e9f277332641a328e010ea7abe33))

### Features

* **resource-explorer:** add the service menu, with Recent and Favorites as list routes ([cd23cc5](https://github.com/Esposter/Esposter/commit/cd23cc594c2145e10a252e1a1e352eb2e94bee1c))
* **resource-explorer:** drop the split view, and name the area everywhere ([6b6f03f](https://github.com/Esposter/Esposter/commit/6b6f03fade342eaf96d8e8414bd6124343ab4bf6))

# [2.36.0](https://github.com/Esposter/Esposter/compare/v2.35.0...v2.36.0) (2026-07-30)

### Bug Fixes

* CI failures, CodeRabbit findings, and Basic-tier reminder dedupe ([96fd87a](https://github.com/Esposter/Esposter/commit/96fd87a1af102dd0314d60b040d3199e546848aa))
* close cross-feature gaps in guard, rollback and revert paths ([eac8e17](https://github.com/Esposter/Esposter/commit/eac8e17afc5be3d37a54605e4a2fa1d1e4b6b7db))
* close lint findings on the resource cleanup tests ([c1c3230](https://github.com/Esposter/Esposter/commit/c1c323010a0ef3c9391050962571c07376a813a0))
* close the defects the develop-to-main review found ([494120b](https://github.com/Esposter/Esposter/commit/494120bf742e6946cc347867187f66e91e2d7a91)), closes [#1029](https://github.com/Esposter/Esposter/issues/1029)
* close the develop-to-main review findings ([3f29155](https://github.com/Esposter/Esposter/commit/3f29155a720cebf09405c443aa1f5e0ffbb4f04e))
* close the latest review findings ([74e62c3](https://github.com/Esposter/Esposter/commit/74e62c3149fc93b673998105b603d82ddd61dc32))
* close the remaining develop-to-main review findings ([358e350](https://github.com/Esposter/Esposter/commit/358e3504c273bf91fad6ec96f4d30092d0cc92fa))
* code review comments ([922b90e](https://github.com/Esposter/Esposter/commit/922b90e6479f0084f29c5dbfb5018500844835b5))
* code review comments ([a739015](https://github.com/Esposter/Esposter/commit/a739015af42462afb2890c6532220a86b974b1c9))
* code review comments ([208fbbe](https://github.com/Esposter/Esposter/commit/208fbbe1545def1aa33c701f33124635d707858d))
* code review comments ([5f98907](https://github.com/Esposter/Esposter/commit/5f98907bd78739c37ace0dcee88062fa2f23dce2))
* docs and snapshots ([211fee5](https://github.com/Esposter/Esposter/commit/211fee5280c8f3697cf021800178ed5be0edee7c))
* lint ([f071e96](https://github.com/Esposter/Esposter/commit/f071e9640eb36ea805a0ce54787347ced20503e0))
* lint develop and refresh package size snapshots ([bb0c40e](https://github.com/Esposter/Esposter/commit/bb0c40e872cdb23e03c9ed7c2931b1479310ed8c))
* narrow the blob deletion payload instead of reaching through the union ([7198911](https://github.com/Esposter/Esposter/commit/7198911fbbaddb326da30f4195f4b8ab487497fa))
* oxlint disable ([7982792](https://github.com/Esposter/Esposter/commit/7982792a00a57951a64229e3e095f6c232866224))
* post-merge integration fallout ([d7f882c](https://github.com/Esposter/Esposter/commit/d7f882cbef6cf79fc4aa781366b27a6bababdb47))
* remove unnecessary lints ([0db3054](https://github.com/Esposter/Esposter/commit/0db3054ddc6808b7cb09912820f66b27d4858450))
* resolve notify closures by binding, restore dead-lettering on recreate ([14bb140](https://github.com/Esposter/Esposter/commit/14bb1404ff931ba1657178b8a1dd1b7fb1ac9f83))
* settle blob fan-outs before rolling back, and gate the publish sweep ([c4a5192](https://github.com/Esposter/Esposter/commit/c4a51925877e87722980a0f8674af63e6597f459))
* snapshots ([633d3f2](https://github.com/Esposter/Esposter/commit/633d3f268b26221a5178efb0b9639480494fc738))
* snapshots ([7e6429c](https://github.com/Esposter/Esposter/commit/7e6429c68b51eb9e6cbf064fab938eee349d87c2))
* snapshots ([d505054](https://github.com/Esposter/Esposter/commit/d505054f6b852fca4fb57131c682cc8a8e1d7466))
* snapshots ([e55471d](https://github.com/Esposter/Esposter/commit/e55471d43085dd03cc7f0cc8ba7866e09486767c))

### Features

* **platform:** TodoList due reminders ([78089f2](https://github.com/Esposter/Esposter/commit/78089f2475bc87e3070e3db57890d6f4507a282d))
* **resource:** favorites, recents, tags, recycle bin and activity blade UI ([4c9ede9](https://github.com/Esposter/Esposter/commit/4c9ede9416c96296bce2f4a9f27d8e795618cb20))
* **users:** public readUser query and userId filter on readPosts ([a238b98](https://github.com/Esposter/Esposter/commit/a238b98fc89764073ba650e3dbf5838b9d82eded))

# [2.35.0](https://github.com/Esposter/Esposter/compare/v2.34.2...v2.35.0) (2026-07-15)

### Bug Fixes

* add db migrations ([fabe3e0](https://github.com/Esposter/Esposter/commit/fabe3e077cf7c464e278f1870600d6f16b9b8f15))
* bugs and add roadmap ([cd3e0ab](https://github.com/Esposter/Esposter/commit/cd3e0abd051c0d17d7d7bc0b9a7a0d9b9d602f51))
* code review comments ([e5d9658](https://github.com/Esposter/Esposter/commit/e5d9658aa458b8f3304bca7ed95a9adbbebae6d8))
* code review comments ([75256b1](https://github.com/Esposter/Esposter/commit/75256b195dc52f474467abd9748c03c9ae809e2c))
* db schema ([831c8c1](https://github.com/Esposter/Esposter/commit/831c8c10aeda8a97a6f2b590a523f9edec2515c5))
* docs + skills ([fd274a1](https://github.com/Esposter/Esposter/commit/fd274a1db9f48dc3816a4ab00abe718f377605df))
* enums and arrays ([faa3f2f](https://github.com/Esposter/Esposter/commit/faa3f2fc2d8e7453fead1ba02cb9b0f294b1b70f))
* indicator ([713f7fc](https://github.com/Esposter/Esposter/commit/713f7fc14e2e159707e08ae0427511bd216260e1))
* lint ([0585f65](https://github.com/Esposter/Esposter/commit/0585f65205d8fc91fb2b3573678faca86194d0f6))
* lint + sanitize html ([cebc09e](https://github.com/Esposter/Esposter/commit/cebc09e9f1cae9eee5da927ea5b1b49a58455dcb))
* lint and tests ([643227b](https://github.com/Esposter/Esposter/commit/643227be2953addc4e7eb0ffbd9db79075273596))
* mount + refactor webpage ([7aa30f9](https://github.com/Esposter/Esposter/commit/7aa30f92bbb4073bffbdfeec1f15e507e3985902))
* prerender build and migrate script ([4e5f563](https://github.com/Esposter/Esposter/commit/4e5f563ec01bf277c3635594f03f1425a23442b9))
* refactor ([47e6295](https://github.com/Esposter/Esposter/commit/47e629569ca054d66507d2a9b85e6d45114671a7))
* scripts etc ([e84fe22](https://github.com/Esposter/Esposter/commit/e84fe2275dbb553c45ab5f16dfc438e4940a4dc9))
* snapshot ([1a341c4](https://github.com/Esposter/Esposter/commit/1a341c4e45b737c6550a6c2d1239a6682f0fd0f0))
* snapshot and script ([b2df969](https://github.com/Esposter/Esposter/commit/b2df9695cd825d4a774386621345f5ef4a79d0cb))
* snapshots ([3891df7](https://github.com/Esposter/Esposter/commit/3891df78866019f8f7453875bd8ba733f6277094))
* snapshots ([9764b23](https://github.com/Esposter/Esposter/commit/9764b23ba8be5cb84229baf997f54ce00c9cef98))
* snapshots ([4929c5e](https://github.com/Esposter/Esposter/commit/4929c5ec8bb318e2bc18cfb5b19125858f2f8e9b))
* test ([085cbe5](https://github.com/Esposter/Esposter/commit/085cbe505d50161fc757657c0032df47143a23c4))
* test bundle size and refactor ([ecd748e](https://github.com/Esposter/Esposter/commit/ecd748e2e964936c9afb3061ae5d57f9bd05547f))
* tests and md ([40c2560](https://github.com/Esposter/Esposter/commit/40c2560782503822ebc6b1d4c0867b40f7c2156c))
* types and partial lint ([b672a10](https://github.com/Esposter/Esposter/commit/b672a10ba489be55b40c1ef11b6aaef4c7e8f233))
* use global crypto.randomUUID in remaining packages ([0c0a671](https://github.com/Esposter/Esposter/commit/0c0a671afa7908bd28785247b5ddc2171d46498b))
* wip ([cf2c92b](https://github.com/Esposter/Esposter/commit/cf2c92b108efb84bad50e151bb749b9cf3257bf8))

### Features

* Add document hub ([515126c](https://github.com/Esposter/Esposter/commit/515126ca01ede96a5b1a63131d1db76fc3f55d15))
* finish phase 5 ([9ab17cb](https://github.com/Esposter/Esposter/commit/9ab17cbb1e3e9e7fd248c27725a227c6a57995dc))

## [2.34.2](https://github.com/Esposter/Esposter/compare/v2.34.1...v2.34.2) (2026-07-05)

### Bug Fixes

* snapshot ([60cc6b7](https://github.com/Esposter/Esposter/commit/60cc6b785a12f313b558560986316de64524b6e6))
* tests and types ([67fc659](https://github.com/Esposter/Esposter/commit/67fc6595f40dce01037dee4f1ee5c703b486d26a))

## [2.34.1](https://github.com/Esposter/Esposter/compare/v2.34.0...v2.34.1) (2026-07-04)

**Note:** Version bump only for package @esposter/shared

# [2.34.0](https://github.com/Esposter/Esposter/compare/v2.33.0...v2.34.0) (2026-07-04)

**Note:** Version bump only for package @esposter/shared

# [2.33.0](https://github.com/Esposter/Esposter/compare/v2.32.1...v2.33.0) (2026-07-03)

### Bug Fixes

* cleanup debug logs ([fa0a35d](https://github.com/Esposter/Esposter/commit/fa0a35daae80aadf3d32745aec9b4e5c165cc614))

## [2.32.1](https://github.com/Esposter/Esposter/compare/v2.32.0...v2.32.1) (2026-07-01)

**Note:** Version bump only for package @esposter/shared

# [2.32.0](https://github.com/Esposter/Esposter/compare/v2.31.1...v2.32.0) (2026-07-01)

### Bug Fixes

* disable linting for vue-tsc for now ([1986687](https://github.com/Esposter/Esposter/commit/1986687fbd26b1a12d15adb5f11eec2a65f0ee3a))
* flushing ([9d91c72](https://github.com/Esposter/Esposter/commit/9d91c725bb9ecc4c0f57b8f8fac2f57217b11d3c))
* remove unnecessary cast ([f1aae12](https://github.com/Esposter/Esposter/commit/f1aae129f70b563c78f268b97534a36ae861c8b0))
* remove unnecessary cast ([662f6fc](https://github.com/Esposter/Esposter/commit/662f6fc0c01c943b2e0738f7e5020c43b3ceb241))
* snapshot size ([36993db](https://github.com/Esposter/Esposter/commit/36993dbfea849005e0655dfd5684e069cdf35f50))

## [2.31.1](https://github.com/Esposter/Esposter/compare/v2.31.0...v2.31.1) (2026-06-25)

**Note:** Version bump only for package @esposter/shared

# [2.31.0](https://github.com/Esposter/Esposter/compare/v2.30.0...v2.31.0) (2026-06-25)

### Bug Fixes

* deep-unwrap class instances in toRawDeep ([0c1644c](https://github.com/Esposter/Esposter/commit/0c1644c147fc53b99a0c9ad4138bebd8d64db5e5))
* follow __v_raw recursively in getRawData to unwrap readonly and nested proxies ([2b47b66](https://github.com/Esposter/Esposter/commit/2b47b66f1ab2ecf0a4668c6cc3a218e398fa4e85))
* snapshot ([1e71ddb](https://github.com/Esposter/Esposter/commit/1e71ddb78a3f3189b7b582c0dac308ee44891af8))
* snapshot ([23eeaa5](https://github.com/Esposter/Esposter/commit/23eeaa5de540983ba42dcdcdffe53ae1cfaa756d))
* wip ([1343361](https://github.com/Esposter/Esposter/commit/1343361ceec9f9638bb9aaaf4e9a30dc394563f3))

# [2.30.0](https://github.com/Esposter/Esposter/compare/v2.29.0...v2.30.0) (2026-06-24)

### Bug Fixes

* explicit ZodObject annotations for isolated-declaration schemas; self-contained sandbox-runtime bundle ([7bf39bc](https://github.com/Esposter/Esposter/commit/7bf39bcb60235cef870fc1dab9abba66fe313390))

### Features

* sandbox-runtime os backend MVP (bwrap RAM-overlay exec, Linux core) ([8741186](https://github.com/Esposter/Esposter/commit/8741186212042fcb03ba962b88eb438a6d875843))
* shared-node bench reporter + migrate benches to vitest bench ([0e39cf7](https://github.com/Esposter/Esposter/commit/0e39cf713eea30d36d50879ba4d56a6bf00fe73e))

# [2.29.0](https://github.com/Esposter/Esposter/compare/v2.28.0...v2.29.0) (2026-06-21)

### Bug Fixes

* snapshots ([31ba759](https://github.com/Esposter/Esposter/commit/31ba759434f62d892b198d06e804fe6450acd7e5))
* types and commands ([e0ad825](https://github.com/Esposter/Esposter/commit/e0ad82515d8bb6c1adc46b3ee30b7fa35650910c))
* unifying vitest ([8e3e6bf](https://github.com/Esposter/Esposter/commit/8e3e6bf186a7fecbd3054cf5b9e80e5763d3c8b0))

# [2.28.0](https://github.com/Esposter/Esposter/compare/v2.27.0...v2.28.0) (2026-06-14)

### Bug Fixes

* add remaining tests ([4d0fc50](https://github.com/Esposter/Esposter/commit/4d0fc50c6248ced2e375e6444e8b9b71e675af84))
* declarations & test values ([fe3febb](https://github.com/Esposter/Esposter/commit/fe3febb4a70b7bef0a715e8236cc92a9200f814e))
* lint and types ([dbd2cff](https://github.com/Esposter/Esposter/commit/dbd2cff9011d99d9fd6afa1a855a8a40a56673f7))
* more tests + refactors ([4d060ba](https://github.com/Esposter/Esposter/commit/4d060bae8b00eeb8bfde2515ecac1a9b928bf85e))
* namings and warnings and types ([3858148](https://github.com/Esposter/Esposter/commit/38581482435dd67ace3fa9e8c825faa4233275c5))
* snapshots and dev env for now ([c774f1c](https://github.com/Esposter/Esposter/commit/c774f1c58f72f5274c74bc97eca204d30bbc09ee))

### Features

* Add drafts and sent ([f86443c](https://github.com/Esposter/Esposter/commit/f86443c1600895a4cbb872e405a0e5417d581239))
* consolidate sanitize html to message ([b586502](https://github.com/Esposter/Esposter/commit/b5865027c92744e360110f522b4107df183fece2))

# [2.27.0](https://github.com/Esposter/Esposter/compare/v2.26.0...v2.27.0) (2026-06-05)

### Bug Fixes

* cleanup normalize string and add tests ([b5085f6](https://github.com/Esposter/Esposter/commit/b5085f677b00a8a5f705637d43de8dae6c66e4d4))
* deps wip ([3c6f204](https://github.com/Esposter/Esposter/commit/3c6f2048a3bc56abc7422e07eaca17dedd6f30e6))
* lint ([854cb76](https://github.com/Esposter/Esposter/commit/854cb764be70d4258cd5c353331acc90472be4a9))
* revert ([8360cdd](https://github.com/Esposter/Esposter/commit/8360cdd61d473b12b6775996a9b69e8de7e11744))
* snapshot ([7ae781a](https://github.com/Esposter/Esposter/commit/7ae781a54fdb09bfe998ef544596609ac893c2ee))
* snapshot ([6d495ad](https://github.com/Esposter/Esposter/commit/6d495adc80788297b2f1cb54caa136e653f4987f))
* snapshot ([ab17d12](https://github.com/Esposter/Esposter/commit/ab17d1201b2bdee2d46711147b7f1fdb385fe1e8))
* tests and lint ([59bcf59](https://github.com/Esposter/Esposter/commit/59bcf59310701d7a1b49934bec2217ce3d77fc42))
* ts6 ([a0e8448](https://github.com/Esposter/Esposter/commit/a0e84485b2ff8c50b8511a86f71006bbeb71d382))
* types ([2d1396e](https://github.com/Esposter/Esposter/commit/2d1396ebb45f9594590bbcf718a669ff33fb4dd1))
* types ([d054777](https://github.com/Esposter/Esposter/commit/d0547770fff3cee5ab2708f9c2c7f8d192696128))
* types ([5bbd321](https://github.com/Esposter/Esposter/commit/5bbd321bb17bc79cbde36d4a230f393a0d9ad830))
* types ([97908b7](https://github.com/Esposter/Esposter/commit/97908b726fb61f68b009674ce0cb81c84c2adb5e))
* types ([cb3ac38](https://github.com/Esposter/Esposter/commit/cb3ac38452ba5c7f0253c4eccfdf9266997e272c))
* types and code review comments ([c01ab87](https://github.com/Esposter/Esposter/commit/c01ab8738a06ae40906b3726052f02e744989799))
* types and migrations ([3cb6145](https://github.com/Esposter/Esposter/commit/3cb6145d43cfb1e046fdf0f589bce9ecad311c3d))
* warnings and snapshot ([cd19cc1](https://github.com/Esposter/Esposter/commit/cd19cc10fa96ab6b792decbc67b60b23bd99cbb6))

### Features

* Add create unique array schema ([b3787f6](https://github.com/Esposter/Esposter/commit/b3787f68be7b0775fae39da02ca4aa57a60641f5))

# [2.26.0](https://github.com/Esposter/Esposter/compare/v2.25.0...v2.26.0) (2026-06-01)

### Bug Fixes

* add isWindows check ([2b101a5](https://github.com/Esposter/Esposter/commit/2b101a5b8d67bb0751d1c7ef01b0253e6aef8190))
* cleanup vitest config to also be shared package ([8c9e5c6](https://github.com/Esposter/Esposter/commit/8c9e5c6a9e2573485c899db3ccaf3b71f0320fe1))
* format ([97800d7](https://github.com/Esposter/Esposter/commit/97800d763300a65d42742bbb919ec9ac2b7c46f8))
* format + perms ([5231b9a](https://github.com/Esposter/Esposter/commit/5231b9a3ec19477ee70573477273d7ba312d3659))
* lint and test snapshots to include linux ([2389fbc](https://github.com/Esposter/Esposter/commit/2389fbc9f692c65fcff37f5e4e766af6b3e3f722))
* migrations + types ([444c5e4](https://github.com/Esposter/Esposter/commit/444c5e42213ab207348e07cc5f845f477c50caf2))
* tests ([1f10236](https://github.com/Esposter/Esposter/commit/1f10236637acb9c78de2d2b876534e6474c2f743))
* tests ([f6db3be](https://github.com/Esposter/Esposter/commit/f6db3bec16323874196b7354f2611f7b146edac5))
* tsconfig ([976e797](https://github.com/Esposter/Esposter/commit/976e79781ed30784a59412aa44c1af8f33ebe4fa))
* vitest config ts ([204792c](https://github.com/Esposter/Esposter/commit/204792cec21bf26495477d793f106dbd99f84ce6))
* wip tests ([87dcb4d](https://github.com/Esposter/Esposter/commit/87dcb4db2a8b0b2d3de7d9eca87d6daab9a47056))

### Features

* Add bundle tests + fix up mocking ([b6db055](https://github.com/Esposter/Esposter/commit/b6db055d8d087fc7cc61e3226939d41d8817f730))
* Add dts bundle size tests ([dfc255a](https://github.com/Esposter/Esposter/commit/dfc255a50259cc6364b6edd97dcd5403c775aa1d))
* Add roles mentions ([3207313](https://github.com/Esposter/Esposter/commit/32073134328a66a0a2429ce595d77f34da4cd614))

# [2.25.0](https://github.com/Esposter/Esposter/compare/v2.24.0...v2.25.0) (2026-05-21)

### Bug Fixes

* types ([f628133](https://github.com/Esposter/Esposter/commit/f62813395668127f7e2cde48093bb1021a5f2d89))

# [2.24.0](https://github.com/Esposter/Esposter/compare/v2.23.0...v2.24.0) (2026-05-15)

### Bug Fixes

* camera issues ([3668328](https://github.com/Esposter/Esposter/commit/3668328ec554170d7fa26821e53d9bf12086a4af))
* code review comments ([326e1d4](https://github.com/Esposter/Esposter/commit/326e1d481d10e83c876eabbaaeffe4538ecf5644))
* lint ([d2f3a99](https://github.com/Esposter/Esposter/commit/d2f3a991715c49af54d2b043ed84d4c68295fb3c))
* lint ([92cce33](https://github.com/Esposter/Esposter/commit/92cce33cbe510ba04dbdf152a0091b231b5e05b3))
* typechecking and code review comments ([2a85e3f](https://github.com/Esposter/Esposter/commit/2a85e3fe2652b11a563b91e1749a6f1ce38be6dc))

### Features

* add call token page ([1428174](https://github.com/Esposter/Esposter/commit/14281742d516d8da6b93d866780fa5e44a6f9102))

# [2.23.0](https://github.com/Esposter/Esposter/compare/v2.22.0...v2.23.0) (2026-05-07)

### Bug Fixes

* code review comments ([680b85e](https://github.com/Esposter/Esposter/commit/680b85ec2fd3d4fcb178b10b6c3b75495382b5ca))
* code review comments ([c9a8f1c](https://github.com/Esposter/Esposter/commit/c9a8f1c368b7036eddb76a2c1099ae22fb80c434))
* code review comments ([4ab7a46](https://github.com/Esposter/Esposter/commit/4ab7a460facafb0a35aa65cac34333f2cc1415d4))
* code review comments ([340d042](https://github.com/Esposter/Esposter/commit/340d042ebd9d0580047f67b84f415c5ecafb74be))
* lint ([f6e79f4](https://github.com/Esposter/Esposter/commit/f6e79f496c45f0d7369e7a288891846d6325bd3f))
* lint and typedoc warnings ([dcd64f4](https://github.com/Esposter/Esposter/commit/dcd64f45e16e41d8002a3cc5c9002c484cd01a43))
* regex ([ccdea20](https://github.com/Esposter/Esposter/commit/ccdea209565ecfafc74927947015b3924615ac99))
* remaining issues ([808764d](https://github.com/Esposter/Esposter/commit/808764d68404871df4632d4b7eadd83af780be0d))
* remove unnecessary bookmarks feature ([cf27594](https://github.com/Esposter/Esposter/commit/cf275943c727cc6f63baa90d7aa8070ebc5f063d))
* wip ([c0962e4](https://github.com/Esposter/Esposter/commit/c0962e4852cd751ebf2748aaea97e9122397e3a3))

### Features

* error handling wip ([74b7969](https://github.com/Esposter/Esposter/commit/74b796949376815f1f54982b7fc52d69bf31986f))
* wip ([16aab97](https://github.com/Esposter/Esposter/commit/16aab97be86dead24d438cb654f16e73117e6304))

# [2.22.0](https://github.com/Esposter/Esposter/compare/v2.21.0...v2.22.0) (2026-04-28)

### Bug Fixes

* loosen TakeOne type ([151ccec](https://github.com/Esposter/Esposter/commit/151ccec377a40445dcc072f8deb501680f01a2e8))

# [2.21.0](https://github.com/Esposter/Esposter/compare/v2.20.0...v2.21.0) (2026-04-15)

### Bug Fixes

* wip ([52a3ba5](https://github.com/Esposter/Esposter/commit/52a3ba58288c49b37072407f1514bed94fd90f2a))

### Features

* Add [@here](https://github.com/here) and [@everyone](https://github.com/everyone) ([710b702](https://github.com/Esposter/Esposter/commit/710b7026e2f6705513f4561327f2d04fb70350e1))

* Add friends ([9ff1c3e](https://github.com/Esposter/Esposter/commit/9ff1c3e02c6c016d358189b7fe557d48273e54ef))

* implement features + fix lint ([e62cdd4](https://github.com/Esposter/Esposter/commit/e62cdd42a44775ba52e06d57030da740c61e1a7a))

# [2.20.0](https://github.com/Esposter/Esposter/compare/v2.19.2...v2.20.0) (2026-03-29)

### Bug Fixes

* cleanup tojson ([33079be](https://github.com/Esposter/Esposter/commit/33079be6c915f062fb7f1029b05d95be0c0ee0bb))

* docs ([34ddfcd](https://github.com/Esposter/Esposter/commit/34ddfcd97470596e5709731a452287b8191545cb))

* finally fix up type issue ([e011ff9](https://github.com/Esposter/Esposter/commit/e011ff94eaa6ee72c49e1d007dbeec35eaf811c8))

* format + fix up some ignores ([6cd632f](https://github.com/Esposter/Esposter/commit/6cd632ff672ad8e0adee51b42cb6f6925f894b96))

* lint ([c2791fb](https://github.com/Esposter/Esposter/commit/c2791fb77b0310d52842e852327b85009021ccb1))

* lint ([82e0aad](https://github.com/Esposter/Esposter/commit/82e0aadfafa9640640963c6b2bcbd8685da1bc48))

* names ([5d3f5fd](https://github.com/Esposter/Esposter/commit/5d3f5fd41eef8b2b841ee9cfc3ebe39ebf8f5f6e))

* types ([4ac6e7c](https://github.com/Esposter/Esposter/commit/4ac6e7c584b15ee11d21420d9cd8f91823b27971))

### Features

* Add oxlint type aware ([eb40e2d](https://github.com/Esposter/Esposter/commit/eb40e2d7da8c606c66053582284264e0fb3a2592))

* Add vue-phaserjs tests ([cd2100f](https://github.com/Esposter/Esposter/commit/cd2100f5c7fd98c8932a48f22f5601d1bba6a905))

* Add vue-phaserjs tests and consolidated scene class ([cc800b6](https://github.com/Esposter/Esposter/commit/cc800b63cff283500e32f5910b669d2c56d34395))

* migrate to oxfmt ([e7a0212](https://github.com/Esposter/Esposter/commit/e7a0212f9ec18d7193c96cc6069ac6ecf168e8bb))

* optimized get properties ([5d0989e](https://github.com/Esposter/Esposter/commit/5d0989edf40586db47880394e6fb104842c0dc72))

* switch to tsgo ([1e504b3](https://github.com/Esposter/Esposter/commit/1e504b3a6ce5144dadbdd9bc543018a35e7b6808))

### Performance Improvements

* optimize ([55c2476](https://github.com/Esposter/Esposter/commit/55c2476eef1a575e5975c8901ec8243496cb19af))

* optimize ([dbbf198](https://github.com/Esposter/Esposter/commit/dbbf198c7b80b0b3f68b19895e9013f345e35854))

* optimize ([1fe0664](https://github.com/Esposter/Esposter/commit/1fe066498dba0ed7705edfe58bd88e7e61373307))

## [2.19.2](https://github.com/Esposter/Esposter/compare/v2.19.1...v2.19.2) (2026-02-05)

**Note:** Version bump only for package @esposter/shared

## [2.19.1](https://github.com/Esposter/Esposter/compare/v2.19.0...v2.19.1) (2026-02-05)

**Note:** Version bump only for package @esposter/shared

# [2.19.0](https://github.com/Esposter/Esposter/compare/v2.18.2...v2.19.0) (2026-02-05)

### Bug Fixes

* add comments and fixup takeOne to just be semantically the same ([d0f74d7](https://github.com/Esposter/Esposter/commit/d0f74d747bd63b968c2a6739fd8a3815430233f7))

* add more fixes ([01d99c3](https://github.com/Esposter/Esposter/commit/01d99c3999de559c97947d9548ee6d2926c2dc36))

* cleanup to have interface in type folder ([e2ddc57](https://github.com/Esposter/Esposter/commit/e2ddc57fbaee004ae656c40aa18d13c06f83b13b))

* directly use index access instead of find boolean ([69fdae5](https://github.com/Esposter/Esposter/commit/69fdae5efd850805ce06595e973c90bed4ddb430))

* finally fix up all type issues ([179e963](https://github.com/Esposter/Esposter/commit/179e9639f3cfdf05e08aff88e4844748158f0a1c))

* oxlint ([3df2ec1](https://github.com/Esposter/Esposter/commit/3df2ec1ad17f36d77780656e27d3034cd3ac32de))

* remaining type issues ([8d87ab9](https://github.com/Esposter/Esposter/commit/8d87ab99a01f59fd70a05a0980a3180416e15bd6))

* remove page ([cc94539](https://github.com/Esposter/Esposter/commit/cc94539eab89680f927f8d6c9f95bd40af34677e))

* remove page ([b287b34](https://github.com/Esposter/Esposter/commit/b287b34cf1d899b1c304c300eb74f549dbf43506))

* replace with takeOne ([845c9ed](https://github.com/Esposter/Esposter/commit/845c9ed7d1fd9d8b9a4d5e730f2f92ad03e3085d))

### Features

* Add fluid simulator ([6c37027](https://github.com/Esposter/Esposter/commit/6c370272187d3892c5bcf97ce6230fa8000d5248))

* Add page ([d186eba](https://github.com/Esposter/Esposter/commit/d186eba58e1e8b1417d0831722876acfee3b67b3))

* Add takeOne ([0924a39](https://github.com/Esposter/Esposter/commit/0924a3914d1d8cf2f863070d1e0dc98e13c2d1c4))

* **test:** add basic tests ([c8779c4](https://github.com/Esposter/Esposter/commit/c8779c4e77457df8f2520d4cc9d08c120493d7e4))

* **test:** add basic tests for text ([95af749](https://github.com/Esposter/Esposter/commit/95af749e61d30fa2daf4a5129190e013966624cd))

* **test:** add basic tests for time ([0f4d55c](https://github.com/Esposter/Esposter/commit/0f4d55c42e524c9ec2bcc67d4964b2c73fa17b2f))

* **test:** add message tests ([3673b8e](https://github.com/Esposter/Esposter/commit/3673b8e6f0923a5761c058a333425617e639414d))

* **test:** Add misc tests ([bcd0a9c](https://github.com/Esposter/Esposter/commit/bcd0a9c847f45a4686e126e2a10d5b8a9a704c10))

* **test:** add more tests + some refactors ([a0ec126](https://github.com/Esposter/Esposter/commit/a0ec12663c8b42ec91d6e87b949c7a21ce744cf1))

* **test:** Add some misc tests ([593b66f](https://github.com/Esposter/Esposter/commit/593b66fdd1a6f3fc0d8d731a0316d4e0b861dc62))

* **test:** add some text tests ([1e251d1](https://github.com/Esposter/Esposter/commit/1e251d1b31a66127e4fb379bed5bc20274cd26b1))

## [2.18.2](https://github.com/Esposter/Esposter/compare/v2.18.1...v2.18.2) (2025-12-10)

**Note:** Version bump only for package @esposter/shared

## [2.18.1](https://github.com/Esposter/Esposter/compare/v2.18.0...v2.18.1) (2025-12-10)

**Note:** Version bump only for package @esposter/shared

# [2.18.0](https://github.com/Esposter/Esposter/compare/v2.17.0...v2.18.0) (2025-12-10)

### Bug Fixes

* lint ([70399d2](https://github.com/Esposter/Esposter/commit/70399d2428f55466828962d7091ca579a1e7ef5c))

### Features

* Add endpoints for user room settings ([316ccff](https://github.com/Esposter/Esposter/commit/316ccff0a3fb23f701778b1004a1af0bf0d7de34))

* fix up the UI to be nice ([a02a4ae](https://github.com/Esposter/Esposter/commit/a02a4ae84884fee5824a22caf0f57a8da845394f))

# [2.17.0](https://github.com/Esposter/Esposter/compare/v2.16.0...v2.17.0) (2025-11-03)

### Features

* Add mock queue client ([079340a](https://github.com/Esposter/Esposter/commit/079340a01b61f47cb0ac753cc811de5676dc0e65))

# [2.16.0](https://github.com/Esposter/Esposter/compare/v2.15.1...v2.16.0) (2025-10-19)

### Bug Fixes

* add files ([7bf631f](https://github.com/Esposter/Esposter/commit/7bf631fc3b6106fcc85768e30917447dcfd3cfdb))

* make accessing process env dynamic so bundler doesn't optimize ([21a8f0e](https://github.com/Esposter/Esposter/commit/21a8f0eaba0b7de72cffc388ca62fdf4a96e793a))

* make getting env function so it is always latest ([9b11dd5](https://github.com/Esposter/Esposter/commit/9b11dd5e6ec352913050100bd50da0575c6875a6))

* put back the environments ([3ea1f39](https://github.com/Esposter/Esposter/commit/3ea1f39fe69d86c3c35fd84ec412079e4b013f60))

### Features

* Add web push to azure func ([cda5d52](https://github.com/Esposter/Esposter/commit/cda5d529235d8d317fb9cd615969cfd68443e697))

## [2.15.1](https://github.com/Esposter/Esposter/compare/v2.15.0...v2.15.1) (2025-10-10)

### Bug Fixes

* add remaining js shims ([60c6643](https://github.com/Esposter/Esposter/commit/60c66434c940ca9610333e68e10a246fa7772716))

* don't circular import self ([5c04718](https://github.com/Esposter/Esposter/commit/5c047189d8faddcdc296cb79655954c0411a398c))

* tests ([cfb9a92](https://github.com/Esposter/Esposter/commit/cfb9a92579f4a591be9cd0aac3a7f4cecfd8e26f))

# [2.15.0](https://github.com/Esposter/Esposter/compare/v2.14.0...v2.15.0) (2025-10-09)

### Bug Fixes

* circular deps ([2efeacf](https://github.com/Esposter/Esposter/commit/2efeacf4c6f9f024291bd88299b17a8b8613afbb))

* date filter value ([f34de46](https://github.com/Esposter/Esposter/commit/f34de46c2197e41589d82dbab1c3186287ec8422))

* deserializing key + make checking length consistent ([736f771](https://github.com/Esposter/Esposter/commit/736f771406a70640b1d81f028e29097aeeb26a5a))

* finally fix up remaining table filter predicate issues ([ae864b9](https://github.com/Esposter/Esposter/commit/ae864b991fae6b29969ee43935666351da36ce17))

* just use oxlint fix ([b333d61](https://github.com/Esposter/Esposter/commit/b333d61406a39977c903b654d97357673f1f42d7))

* lint ([437f01f](https://github.com/Esposter/Esposter/commit/437f01f31e381d85717db8e97b5e29d516bf92d8))

* move deps back to respective packages properly ([5a55e2d](https://github.com/Esposter/Esposter/commit/5a55e2d29f3de9d88bb68779780e983e9388457f))

* package json ([f3fbfed](https://github.com/Esposter/Esposter/commit/f3fbfedc9772b653d34b2f2621d9dbf2612c3bd1))

* types and lint ([6518c40](https://github.com/Esposter/Esposter/commit/6518c40541d214b22d72e691fbc1aeba56623c70))

* use array contains for checking mimetypes ([f878f91](https://github.com/Esposter/Esposter/commit/f878f91a6d4cf55e0be9fe03d75d77c32929994a))

### Features

* Add date picker ([b1cba14](https://github.com/Esposter/Esposter/commit/b1cba14594830339fed08a11c51f3cd1470b88fd))

* Add has filter ([052999c](https://github.com/Esposter/Esposter/commit/052999cb1e255d2756ac8a0b6405810cd6fb8800))

* Add lerna watch ([495631f](https://github.com/Esposter/Esposter/commit/495631fc018bfe3cf44674b8249378fa29dcc7fd))

* Add pin message UI ([bbbc388](https://github.com/Esposter/Esposter/commit/bbbc38815924cb6a3ae07c2cc448a5c47e559395))

* Add search operator with array contains ([d88f723](https://github.com/Esposter/Esposter/commit/d88f72329a185554268c47e29d794e9c6f306a3e))

* Add serializing and converting filters to clauses ([780fa36](https://github.com/Esposter/Esposter/commit/780fa363ab78d193c1917d44d1b34f2dcfce98d3))

* Add webhook pkg ([ae1477f](https://github.com/Esposter/Esposter/commit/ae1477f28b6b6df94da98cec1c944ff9de96e258))

* move db schema to package ([39895ca](https://github.com/Esposter/Esposter/commit/39895cab56fbe31d35f6178e2cdd7e5bf0a37ab7))

### Performance Improvements

* remove unnecessary brackets ([601d298](https://github.com/Esposter/Esposter/commit/601d2984ef192e456f3e9ae786127a10b27bae16))

# [2.14.0](https://github.com/Esposter/Esposter/compare/v2.13.1...v2.14.0) (2025-09-14)

### Bug Fixes

* Add MapValue type ([5ad7ee0](https://github.com/Esposter/Esposter/commit/5ad7ee0c7e7a36b0d712e545175852a2b8eb9bb2))

## [2.13.1](https://github.com/Esposter/Esposter/compare/v2.13.0...v2.13.1) (2025-08-31)

**Note:** Version bump only for package @esposter/shared

# [2.13.0](https://github.com/Esposter/Esposter/compare/v2.12.0...v2.13.0) (2025-08-31)

### Bug Fixes

* move is partition key and is row key to shared and fix up some things with search bar ([a3409c4](https://github.com/Esposter/Esposter/commit/a3409c476fed907a2ac9f0c26816c0a621821ca7))

* null condition ([d3f9292](https://github.com/Esposter/Esposter/commit/d3f9292ec5a4d4b4f23ba70a4a8654debfdd8d96))

* self-ref ([6a8db43](https://github.com/Esposter/Esposter/commit/6a8db4359d617f59c58663fda456d641bbba750f))

### Features

* Add basic search first ([8d413dc](https://github.com/Esposter/Esposter/commit/8d413dc1707db91a8370d1777dab3dc538d90826))

# [2.12.0](https://github.com/Esposter/Esposter/compare/v2.11.0...v2.12.0) (2025-08-15)

### Bug Fixes

* support unary operators and ne binary operator ([b70e1b1](https://github.com/Esposter/Esposter/commit/b70e1b16654ad1ddcdf38191acfbfb00141818b4))

### Features

* soft delete messages ([9305888](https://github.com/Esposter/Esposter/commit/93058887adcfa25d94ee7476187816a8de197e3b))

# [2.11.0](https://github.com/Esposter/Esposter/compare/v2.10.0...v2.11.0) (2025-08-11)

### Features

* Add filter parser ([e70e1f3](https://github.com/Esposter/Esposter/commit/e70e1f3f8982dbcbe876e431db0ec388bd6fdb67))

# [2.10.0](https://github.com/Esposter/Esposter/compare/v2.9.0...v2.10.0) (2025-08-10)

### Features

* Add jumping to specific messages ([4fdd9fa](https://github.com/Esposter/Esposter/commit/4fdd9faeff5c1bf6a558162edde66745ab55d79e))

# [2.9.0](https://github.com/Esposter/Esposter/compare/v2.8.1...v2.9.0) (2025-07-19)

**Note:** Version bump only for package @esposter/shared

## [2.8.1](https://github.com/Esposter/Esposter/compare/v2.8.0...v2.8.1) (2025-07-09)

**Note:** Version bump only for package @esposter/shared

# [2.8.0](https://github.com/Esposter/Esposter/compare/v2.7.0...v2.8.0) (2025-07-09)

**Note:** Version bump only for package @esposter/shared

# [2.7.0](https://github.com/Esposter/Esposter/compare/v2.6.0...v2.7.0) (2025-07-09)

### Bug Fixes

* links ([54b8d18](https://github.com/Esposter/Esposter/commit/54b8d1892eb340a7150286306a5d8ea44a0e0a43))

### Features

* Add azure-mock library ([7391d18](https://github.com/Esposter/Esposter/commit/7391d1822b7fc6249efc58f041e2c99fb77cef5c))

# [2.6.0](https://github.com/Esposter/Esposter/compare/v2.5.0...v2.6.0) (2025-07-09)

### Features

* Add oxlint rules to prep eslint migration later in the future ([45d8b00](https://github.com/Esposter/Esposter/commit/45d8b00c2223a92d937dc0734ff8702661c9882c))

# [2.5.0](https://github.com/Esposter/Esposter/compare/v2.4.1...v2.5.0) (2025-06-19)

### Bug Fixes

* Add oxlint files to turn off eslint ones ([bdc7aed](https://github.com/Esposter/Esposter/commit/bdc7aed1dfab9d0c8527588cec61a7eb073aa523))

### Features

* Add some small tests to shared pkg ([c6da15f](https://github.com/Esposter/Esposter/commit/c6da15f1a302cc92c743047943051eba748c7f4c))

### Performance Improvements

* Add oxlint ([2e92e38](https://github.com/Esposter/Esposter/commit/2e92e38522ba45bc223543e714010567aee6a0b2))

## [2.4.1](https://github.com/Esposter/Esposter/compare/v2.4.0...v2.4.1) (2025-05-28)

**Note:** Version bump only for package @esposter/shared

# [2.4.0](https://github.com/Esposter/Esposter/compare/v2.3.0...v2.4.0) (2025-05-23)

**Note:** Version bump only for package @esposter/shared

# [2.3.0](https://github.com/Esposter/Esposter/compare/v2.2.1...v2.3.0) (2025-05-16)

**Note:** Version bump only for package @esposter/shared

## [2.2.1](https://github.com/Esposter/Esposter/compare/v2.2.0...v2.2.1) (2025-05-14)

### Bug Fixes

* make package json fields consistent ([d94cebc](https://github.com/Esposter/Esposter/commit/d94cebc5b8009a79a4572f4021ebee35f6efe1ef))

# [2.2.0](https://github.com/Esposter/Esposter/compare/v2.1.0...v2.2.0) (2025-05-14)

### Bug Fixes

* badge links ([9a91428](https://github.com/Esposter/Esposter/commit/9a9142840f701ee520d3d1cfe2aac7cbd1f2c6c4))

* badge links ([9be88e9](https://github.com/Esposter/Esposter/commit/9be88e919ddb7b13ad328a7996fcee05b97270c1))

* badge links ([c06a71b](https://github.com/Esposter/Esposter/commit/c06a71b34f5a8254323185833939365ab360a5fd))

# [2.1.0](https://github.com/Esposter/Esposter/compare/v2.0.0...v2.1.0) (2025-04-25)

### Bug Fixes

* build inheritance ([a3361c7](https://github.com/Esposter/Esposter/commit/a3361c73b1e5fd1a63edbf082c07fb3a2de74153))

# [2.0.0](https://github.com/Esposter/Esposter/compare/v1.42.3...v2.0.0) (2025-04-19)

**Note:** Version bump only for package @esposter/shared

## [1.42.3](https://github.com/Esposter/Esposter/compare/v1.42.2...v1.42.3) (2025-04-19)

**Note:** Version bump only for package @esposter/shared

## [1.42.2](https://github.com/Esposter/Esposter/compare/v1.42.1...v1.42.2) (2025-04-19)

**Note:** Version bump only for package @esposter/shared

## [1.42.1](https://github.com/Esposter/Esposter/compare/v1.42.0...v1.42.1) (2025-04-19)

**Note:** Version bump only for package @esposter/shared

# [1.42.0](https://github.com/Esposter/Esposter/compare/v1.41.0...v1.42.0) (2025-04-19)

### Bug Fixes

* some formatting/lint ([a4dd6d8](https://github.com/Esposter/Esposter/commit/a4dd6d8921ea0b0e6e38ebbf66cc308d20a9a99d))

### Features

* Change to use symlinks ([6efc67a](https://github.com/Esposter/Esposter/commit/6efc67a13aa2aec0b3d2b494a857095106b9ad44))

* try migrate to rolldown ([378d3ff](https://github.com/Esposter/Esposter/commit/378d3ffff8f4e79675eb7956dadfb61d2c0f809e))

# [1.41.0](https://github.com/Esposter/Esposter/compare/v1.40.0...v1.41.0) (2025-04-06)

**Note:** Version bump only for package @esposter/shared

# [1.40.0](https://github.com/Esposter/Esposter/compare/v1.39.0...v1.40.0) (2025-03-31)

### Bug Fixes

* uuid search regex ([de006ab](https://github.com/Esposter/Esposter/commit/de006ab5486a55f8ba6c67154567d889f5d9b9ca))

# [1.39.0](https://github.com/Esposter/Esposter/compare/v1.38.1...v1.39.0) (2025-03-28)

**Note:** Version bump only for package @esposter/shared

## [1.38.1](https://github.com/Esposter/Esposter/compare/v1.38.0...v1.38.1) (2025-03-12)

**Note:** Version bump only for package @esposter/shared

# [1.38.0](https://github.com/Esposter/Esposter/compare/v1.37.1...v1.38.0) (2025-03-12)

**Note:** Version bump only for package @esposter/shared

## [1.37.1](https://github.com/Esposter/Esposter/compare/v1.37.0...v1.37.1) (2025-02-15)

**Note:** Version bump only for package @esposter/shared

# [1.37.0](https://github.com/Esposter/Esposter/compare/v1.35.0...v1.37.0) (2025-02-15)

### Bug Fixes

* move single-use packages to their own package folder and build with rollup ([b8970e4](https://github.com/Esposter/Esposter/commit/b8970e4f4eb5872944693ebd73a75cd28ca4b94e))

# [1.35.0](https://github.com/Esposter/Esposter/compare/v1.34.0...v1.35.0) (2025-02-08)

**Note:** Version bump only for package @esposter/shared

# [1.34.0](https://github.com/Esposter/Esposter/compare/v1.33.0...v1.34.0) (2025-01-23)

**Note:** Version bump only for package @esposter/shared

# [1.33.0](https://github.com/Esposter/Esposter/compare/v1.32.0...v1.33.0) (2025-01-14)

**Note:** Version bump only for package @esposter/shared

# [1.32.0](https://github.com/Esposter/Esposter/compare/v1.31.0...v1.32.0) (2025-01-03)

**Note:** Version bump only for package @esposter/shared

# [1.31.0](https://github.com/Esposter/Esposter/compare/v1.30.0...v1.31.0) (2024-12-06)

**Note:** Version bump only for package @esposter/shared

# [1.30.0](https://github.com/Esposter/Esposter/compare/v1.29.2...v1.30.0) (2024-11-28)

**Note:** Version bump only for package @esposter/shared

## [1.29.2](https://github.com/Esposter/Esposter/compare/v1.29.1...v1.29.2) (2024-11-27)

**Note:** Version bump only for package @esposter/shared

## [1.29.1](https://github.com/Esposter/Esposter/compare/v1.29.0...v1.29.1) (2024-11-26)

### Bug Fixes

* rename to util to be same ([668e471](https://github.com/Esposter/Esposter/commit/668e471c08b2be127cef074952fc8c67bc8c4471))

# [1.29.0](https://github.com/Esposter/Esposter/compare/v1.28.1...v1.29.0) (2024-11-26)

**Note:** Version bump only for package @esposter/shared

## [1.28.1](https://github.com/Esposter/Esposter/compare/v1.28.0...v1.28.1) (2024-11-20)

**Note:** Version bump only for package @esposter/shared

# [1.28.0](https://github.com/Esposter/Esposter/compare/v1.27.0...v1.28.0) (2024-11-16)

**Note:** Version bump only for package @esposter/shared

# [1.27.0](https://github.com/Esposter/Esposter/compare/v1.26.0...v1.27.0) (2024-11-05)

**Note:** Version bump only for package @esposter/shared

# [1.26.0](https://github.com/Esposter/Esposter/compare/v1.25.0...v1.26.0) (2024-11-02)

**Note:** Version bump only for package @esposter/shared

# [1.25.0](https://github.com/Esposter/Esposter/compare/v1.24.2...v1.25.0) (2024-10-22)

### Bug Fixes

* lint for vue files and remaining packages ([11bb52f](https://github.com/Esposter/Esposter/commit/11bb52fbe53725a6fd1f835f9ce128a7a911b276))

## [1.24.2](https://github.com/Esposter/Esposter/compare/v1.24.1...v1.24.2) (2024-10-17)

**Note:** Version bump only for package @esposter/shared

## [1.24.1](https://github.com/Esposter/Esposter/compare/v1.24.0...v1.24.1) (2024-10-17)

**Note:** Version bump only for package @esposter/shared

# [1.24.0](https://github.com/Esposter/Esposter/compare/v1.23.0...v1.24.0) (2024-10-14)

**Note:** Version bump only for package @esposter/shared

# [1.23.0](https://github.com/Esposter/Esposter/compare/v1.22.0...v1.23.0) (2024-10-08)

**Note:** Version bump only for package @esposter/shared

# [1.22.0](https://github.com/Esposter/Esposter/compare/v1.21.5...v1.22.0) (2024-09-28)

**Note:** Version bump only for package @esposter/shared

## [1.21.5](https://github.com/Esposter/Esposter/compare/v1.21.4...v1.21.5) (2024-09-18)

**Note:** Version bump only for package @esposter/shared

## [1.21.4](https://github.com/Esposter/Esposter/compare/v1.21.3...v1.21.4) (2024-09-18)

**Note:** Version bump only for package @esposter/shared

## [1.21.3](https://github.com/Esposter/Esposter/compare/v1.21.2...v1.21.3) (2024-09-16)

**Note:** Version bump only for package @esposter/shared

## [1.21.2](https://github.com/Esposter/Esposter/compare/v1.21.1...v1.21.2) (2024-09-14)

**Note:** Version bump only for package @esposter/shared

## [1.21.1](https://github.com/Esposter/Esposter/compare/v1.21.0...v1.21.1) (2024-09-14)

**Note:** Version bump only for package @esposter/shared

# [1.21.0](https://github.com/Esposter/Esposter/compare/v1.20.2...v1.21.0) (2024-09-14)

### Features

* Add typedoc generation ([81c6d2a](https://github.com/Esposter/Esposter/commit/81c6d2a5ac321d44ff16934e616e2c11e9c872af))

## [1.20.2](https://github.com/Esposter/Esposter/compare/v1.20.1...v1.20.2) (2024-09-13)

**Note:** Version bump only for package @esposter/shared

## [1.20.1](https://github.com/Esposter/Esposter/compare/v1.20.0...v1.20.1) (2024-09-13)

**Note:** Version bump only for package @esposter/shared

# [1.20.0](https://github.com/Esposter/Esposter/compare/v1.19.0...v1.20.0) (2024-09-13)

### Bug Fixes

* package imports ([0d975a9](https://github.com/Esposter/Esposter/commit/0d975a9dc923ef8cd18d189820d5678a3cae6279))

# [1.19.0](https://github.com/Esposter/Esposter/compare/v1.18.0...v1.19.0) (2024-09-13)

### Features

* Add vue-phaserjs package ([5f158f5](https://github.com/Esposter/Esposter/commit/5f158f5e07da10dd0593257a7ba06d53a49323c9))

# [1.18.0](https://github.com/Esposter/Esposter/compare/v1.17.0...v1.18.0) (2024-09-13)

### Bug Fixes

* shared + vue-phaser pkgs + app usage ([b560736](https://github.com/Esposter/Esposter/commit/b5607366da843044a2229337f90a6613b3ec44b7))

### Features

* Added vue-phaser package ([af172cf](https://github.com/Esposter/Esposter/commit/af172cf7930b9d498b0c408b48307c6a04ff2fcd))

# [1.17.0](https://github.com/Esposter/Esposter/compare/v1.16.0...v1.17.0) (2024-08-07)

**Note:** Version bump only for package @esposter/shared

# [1.16.0](https://github.com/Esposter/Esposter/compare/v1.15.0...v1.16.0) (2024-08-01)

**Note:** Version bump only for package @esposter/shared

# [1.15.0](https://github.com/Esposter/Esposter/compare/v1.14.0...v1.15.0) (2024-07-01)

### Features

* Support generating barrle files for vue ([62f4a06](https://github.com/Esposter/Esposter/commit/62f4a06f7c6e966d3bad0bcceb74f64f91f46451))

# [1.14.0](https://github.com/Esposter/Esposter/compare/v1.13.0...v1.14.0) (2024-06-27)

**Note:** Version bump only for package @esposter/shared

# [1.13.0](https://github.com/Esposter/Esposter/compare/v1.12.0...v1.13.0) (2024-06-18)

**Note:** Version bump only for package @esposter/shared

# [1.12.0](https://github.com/Esposter/Esposter/compare/v1.11.2...v1.12.0) (2024-06-08)

**Note:** Version bump only for package @esposter/shared

## [1.11.2](https://github.com/Esposter/Esposter/compare/v1.11.1...v1.11.2) (2024-06-04)

**Note:** Version bump only for package @esposter/shared

## [1.11.1](https://github.com/Esposter/Esposter/compare/v1.11.0...v1.11.1) (2024-06-04)

**Note:** Version bump only for package @esposter/shared

# [1.11.0](https://github.com/Esposter/Esposter/compare/v1.10.0...v1.11.0) (2024-06-04)

### Bug Fixes

* Make pwsh run properly on windows ([94ef8cf](https://github.com/Esposter/Esposter/commit/94ef8cf7ec0edc924d04fc58df88818dd281b9ce))

### Features

* successfully used vue package ([5d1ac61](https://github.com/Esposter/Esposter/commit/5d1ac61970afe222f3841232e2225a88cf097b2b))

# [1.10.0](https://github.com/Esposter/Esposter/compare/v1.9.1...v1.10.0) (2024-05-28)

**Note:** Version bump only for package @esposter/shared

## [1.9.1](https://github.com/Esposter/Esposter/compare/v1.9.0...v1.9.1) (2024-05-21)

### Bug Fixes

* move runtime deps to root ([07eaa9f](https://github.com/Esposter/Esposter/commit/07eaa9f54f0dd1b625c6f6bdacaef2f290b9db5a))

# [1.9.0](https://github.com/Esposter/Esposter/compare/v1.7.1...v1.9.0) (2024-05-20)

### Bug Fixes

* lint ([2620a47](https://github.com/Esposter/Esposter/commit/2620a472120d9d53079b8ae0fc5230c772b2fc4d))

* remove unnecessary vscode settings + move data-urls to root ([7d7ba46](https://github.com/Esposter/Esposter/commit/7d7ba466f0bd137d25472591a81a7b4b9a979117))

* revert to non config dir ([0b5078a](https://github.com/Esposter/Esposter/commit/0b5078af8e2ba5f6eaaa3290573240e5b55640fa))

* stuff up ([1852568](https://github.com/Esposter/Esposter/commit/185256899307c2e9a0e9f64c1a0e038498cb9ad9))

### Features

* Add shared rollup ([89b938f](https://github.com/Esposter/Esposter/commit/89b938f6c27b52d5883b78d7b98be93b8d09f946))

* use rollup-plugin-dts ([fbb2c50](https://github.com/Esposter/Esposter/commit/fbb2c503c9fb13a509df9ec8af87cd7bd9093dfe))

## [1.7.1](https://github.com/Esposter/Esposter/compare/v1.7.0...v1.7.1) (2024-05-18)

**Note:** Version bump only for package @esposter/shared

# [1.7.0](https://github.com/Esposter/Esposter/compare/v1.1.2...v1.7.0) (2024-05-18)

### Bug Fixes

* commit changes ([25b569d](https://github.com/Esposter/Esposter/commit/25b569d3529ea01b7bcebe78114267dea523a92f))

### Features

* move nuxt app to separate package ([a0546f6](https://github.com/Esposter/Esposter/commit/a0546f672564ac0fe26e44eee29c9b752b1ee851))

# [1.6.0](https://github.com/Esposter/Esposter/compare/v1.1.2...v1.6.0) (2024-05-18)

### Bug Fixes

* commit changes ([25b569d](https://github.com/Esposter/Esposter/commit/25b569d3529ea01b7bcebe78114267dea523a92f))

### Features

* move nuxt app to separate package ([a0546f6](https://github.com/Esposter/Esposter/commit/a0546f672564ac0fe26e44eee29c9b752b1ee851))

# [1.5.0](https://github.com/Esposter/Esposter/compare/v1.1.2...v1.5.0) (2024-05-18)

### Bug Fixes

* commit changes ([25b569d](https://github.com/Esposter/Esposter/commit/25b569d3529ea01b7bcebe78114267dea523a92f))

### Features

* move nuxt app to separate package ([a0546f6](https://github.com/Esposter/Esposter/commit/a0546f672564ac0fe26e44eee29c9b752b1ee851))

# [1.4.0](https://github.com/Esposter/Esposter/compare/v1.1.2...v1.4.0) (2024-05-18)

### Bug Fixes

* commit changes ([25b569d](https://github.com/Esposter/Esposter/commit/25b569d3529ea01b7bcebe78114267dea523a92f))

### Features

* move nuxt app to separate package ([a0546f6](https://github.com/Esposter/Esposter/commit/a0546f672564ac0fe26e44eee29c9b752b1ee851))

# [1.3.0](https://github.com/Esposter/Esposter/compare/v1.1.2...v1.3.0) (2024-05-18)

### Bug Fixes

* commit changes ([25b569d](https://github.com/Esposter/Esposter/commit/25b569d3529ea01b7bcebe78114267dea523a92f))

### Features

* move nuxt app to separate package ([a0546f6](https://github.com/Esposter/Esposter/commit/a0546f672564ac0fe26e44eee29c9b752b1ee851))

# [1.2.0](https://github.com/Esposter/Esposter/compare/v1.1.2...v1.2.0) (2024-05-18)

### Features

* move nuxt app to separate package ([a0546f6](https://github.com/Esposter/Esposter/commit/a0546f672564ac0fe26e44eee29c9b752b1ee851))

## [1.1.2](https://github.com/Esposter/Esposter/compare/v1.1.1...v1.1.2) (2024-05-18)

**Note:** Version bump only for package @esposter/shared

## [1.1.1](https://github.com/Esposter/Esposter/compare/v1.1.0...v1.1.1) (2024-05-18)

**Note:** Version bump only for package @esposter/shared

# [1.1.0](https://github.com/Esposter/Esposter/compare/v1.0.28...v1.1.0) (2024-05-18)

### Features

- Use org namespace ([d047f93](https://github.com/Esposter/Esposter/commit/d047f93de271dde70fa91ef0bb20fcae701b0712))

## [1.0.30](https://github.com/Esposter/Esposter/compare/v1.0.28...v1.0.30) (2024-05-18)

**Note:** Version bump only for package @esposter/shared

## [1.0.29](https://github.com/Esposter/Esposter/compare/v1.0.28...v1.0.29) (2024-05-18)

**Note:** Version bump only for package @esposter/shared

## [1.0.28](https://github.com/Esposter/Esposter/compare/v1.0.27...v1.0.28) (2024-05-18)

**Note:** Version bump only for package @esposter/shared

## [1.0.27](https://github.com/Esposter/Esposter/compare/v1.0.26...v1.0.27) (2024-05-17)

**Note:** Version bump only for package @esposter/shared

## [1.0.26](https://github.com/Esposter/Esposter/compare/v1.0.25...v1.0.26) (2024-05-17)

### Bug Fixes

- use esm + polyfill zlib ([f99f6be](https://github.com/Esposter/Esposter/commit/f99f6beaa90387a5fa2a085622587c68220746c0))
