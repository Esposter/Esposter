# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [4.27.0](https://github.com/Esposter/Esposter/compare/v4.26.0...v4.27.0) (2026-12-31)

**Note:** Version bump only for package @esposter/db-schema

# [4.26.0](https://github.com/Esposter/Esposter/compare/v4.25.0...v4.26.0) (2026-12-27)

**Note:** Version bump only for package @esposter/db-schema

# [4.25.0](https://github.com/Esposter/Esposter/compare/v4.24.2...v4.25.0) (2026-12-26)

**Note:** Version bump only for package @esposter/db-schema

## [4.24.2](https://github.com/Esposter/Esposter/compare/v4.24.1...v4.24.2) (2026-12-19)

**Note:** Version bump only for package @esposter/db-schema

## [4.24.1](https://github.com/Esposter/Esposter/compare/v4.24.0...v4.24.1) (2026-12-17)

**Note:** Version bump only for package @esposter/db-schema

# [4.24.0](https://github.com/Esposter/Esposter/compare/v4.23.0...v4.24.0) (2026-12-16)

### Features

* **image-studio:** the model is served from one public Hugging Face repository ([33d2b70](https://github.com/Esposter/Esposter/commit/33d2b70189dbe92c14b21c9cb93b07365fad4d1b))

### Performance Improvements

* **db-schema:** the data export index leads with the user and orders by the request time ([ea3ab81](https://github.com/Esposter/Esposter/commit/ea3ab81a352a6d295318a0255101f0d7c4208394))

# [4.23.0](https://github.com/Esposter/Esposter/compare/v4.22.0...v4.23.0) (2026-12-14)

### Bug Fixes

* **db-schema:** a webhook username is held to a user's name, the emoji tag counts its segments without a list, and the unused room emoji schema and the message schemas' shape forms are finished ([4d5af1a](https://github.com/Esposter/Esposter/commit/4d5af1aaa97bda37f20f1cac6071207a47991f50))
* delete an unreferenced asset once its grace window passes ([f3fc306](https://github.com/Esposter/Esposter/commit/f3fc306b33c21c183cf5bbbcb4e08f3f804e2285))
* give back the bytes of a rolled back create and a mismatched asset ([c6d9dea](https://github.com/Esposter/Esposter/commit/c6d9dea07238fe7628bccfc505f582680c94def5))
* hold the resource lease across a blob deletion and release what a failed delete removed ([f8d1159](https://github.com/Esposter/Esposter/commit/f8d1159043a068de00852971913b84f58c102a27))

# [4.22.0](https://github.com/Esposter/Esposter/compare/v4.21.0...v4.22.0) (2026-12-05)

### Bug Fixes

* **lint:** the value-set casing ban leaves a relational read's boolean `with` alone ([44e7625](https://github.com/Esposter/Esposter/commit/44e7625edb190909b3a835100c395d1a7397bd14))

# [4.21.0](https://github.com/Esposter/Esposter/compare/v4.20.0...v4.21.0) (2026-12-03)

**Note:** Version bump only for package @esposter/db-schema

# [4.20.0](https://github.com/Esposter/Esposter/compare/v4.19.0...v4.20.0) (2026-12-02)

### Bug Fixes

* **db-schema:** a column typed any is no derived column, so DerivedKeys leaves it out of the readonly and draft keys ([deb71f3](https://github.com/Esposter/Esposter/commit/deb71f39f4dec5fbdc97aafae2b6d6700399e615))
* **db-schema:** a comment whose markup shows no text is refused ([305615a](https://github.com/Esposter/Esposter/commit/305615a9993feb3edc6016140a5505f85c84d84a))
* **db-schema:** a derived value is readonly in its row type, and a patch omits the derived keys ([4c7fbbc](https://github.com/Esposter/Esposter/commit/4c7fbbc8006d4620e9c8da2e65575520e6fde5ad))
* **db-schema:** a page cursor carries any sort value, and a message body needs text or a file ([adb87ca](https://github.com/Esposter/Esposter/commit/adb87cae5f7f12979cd9624c436bd5c8f1bdf9ba))
* **db-schema:** a poll is created with no votes, and a vote that would carry a poll past the message bound is refused ([6f81338](https://github.com/Esposter/Esposter/commit/6f8133897b610e4a67568cb5b42e40c2f74cb14a))
* **db-schema:** a program participant's key is normalised, and the export index names its status values ([fdc8b5f](https://github.com/Esposter/Esposter/commit/fdc8b5f6a875df9cc5cb3c8f31a0edea65f18c5d))
* **db-schema:** a version's hash and base are checked as content addresses, and a publication's content version has no default ([e6e7c39](https://github.com/Esposter/Esposter/commit/e6e7c394b2d708f606893992479753b5ecadbd56))
* **db-schema:** moderation records outlive a deleted member, with the member cleared ([3ecf132](https://github.com/Esposter/Esposter/commit/3ecf1320c92cee25985f8d72e90a31afad4b3d01))
* **db-schema:** the answer-only counters share one declaration, which the duplicate-code scan passes ([ed6240a](https://github.com/Esposter/Esposter/commit/ed6240a088b9c0da26c4a8dac42ffb1cfbcedbc3))
* **db-schema:** the non-empty message schema states its length bound on its output, and the invite test sends a link ([f0f8011](https://github.com/Esposter/Esposter/commit/f0f8011098a45ff174fa743beba9c485a5dbfb10))
* **db-schema:** the notification channel map is annotated with its record type again, so a reader's includes of a channel typechecks ([1f30c00](https://github.com/Esposter/Esposter/commit/1f30c001acecad8da9a96814871a83519b8d7650))
* **db-schema:** the realtime frames refuse a repeated entry, and one envelope factory builds the event schemas ([86bc9bf](https://github.com/Esposter/Esposter/commit/86bc9bfc98de4e5055a93d1279b88dfe6045f34f))
* **db-schema:** the room emoji unique index names its partial predicate's column ([77bf270](https://github.com/Esposter/Esposter/commit/77bf270d4a97a9a1b4756eb165fbd5cc92c17ced))
* **db-schema:** the tombstone registry lists the D1 tables under schema/, and a commented-out call is no call ([b43c17a](https://github.com/Esposter/Esposter/commit/b43c17a9834ebf87c212410690cc718f35d6fc93))
* **derived:** the derived-key lint imports the derived set from db-schema, so the root config loads on a fresh checkout ([4f64e54](https://github.com/Esposter/Esposter/commit/4f64e54e6eb25492842427822211db7ff569bf37))
* **message:** a refused participant add keeps the picked friend in the picker, and the notification levels come from one values array ([8f45812](https://github.com/Esposter/Esposter/commit/8f45812d26f8fe1b9ad011dd5028915cb5cc4dfc))
* **realtime:** a recount the queue never delivers no longer pins its room's pending mark ([09b07b5](https://github.com/Esposter/Esposter/commit/09b07b551dac23de1b48039db363a96ac29fa2f6))

### Features

* **db-schema:** a count or sum over a relation has a trigger template ([0faa016](https://github.com/Esposter/Esposter/commit/0faa0166d30947d38bb4d005798c2bda96cd94e5))
* **db-schema:** derived columns declare their kind, inputs and prediction beside the column ([731aa34](https://github.com/Esposter/Esposter/commit/731aa34324a8006b656f8ded480881876c802f96))
* **db-schema:** derived values are branded, so their rows are readonly and their drafts omit them ([09c6da7](https://github.com/Esposter/Esposter/commit/09c6da7f56f2c4a9f1a36ff1a9ba9746100743df))
* **derived:** a failed mention write queues a room recount from its messages ([0adb7a7](https://github.com/Esposter/Esposter/commit/0adb7a7cf4b41a1119838d30f328d48834cb398c))
* **derived:** the post counts and ranking are kept by the database ([c462bbc](https://github.com/Esposter/Esposter/commit/c462bbccdf5c73cb9d924ac760c4387c90e192fe))
* **scripts:** the derived set is generated from the declarations and checked against them ([0614d90](https://github.com/Esposter/Esposter/commit/0614d904c1fc9e4c434617d506bee0cb64b5ae2c))
* **web:** the dev server proxies each served public bucket's path onto the assets route, so the assets base is the origin in every environment ([2db82fd](https://github.com/Esposter/Esposter/commit/2db82fd2d43f1eb3c9c1c381cf8cd24bca5c524f))

### Reverts

* **web:** local dev reads the dev environment's hosted assets, so the dev server has no route to proxy onto ([db31082](https://github.com/Esposter/Esposter/commit/db31082b8257ee1e15d457ca77b39551bfba57fa))

# [4.19.0](https://github.com/Esposter/Esposter/compare/v4.18.0...v4.19.0) (2026-11-27)

**Note:** Version bump only for package @esposter/db-schema

# [4.18.0](https://github.com/Esposter/Esposter/compare/v4.17.0...v4.18.0) (2026-11-27)

**Note:** Version bump only for package @esposter/db-schema

# [4.17.0](https://github.com/Esposter/Esposter/compare/v4.16.0...v4.17.0) (2026-11-25)

### Bug Fixes

* **db-schema:** the relation directives keep their reason on the directive line ([a41fa4b](https://github.com/Esposter/Esposter/commit/a41fa4bb87a84a8386e48120d456198cf68fc5a2))
* **db-schema:** the reminder content comment drops the backticks on a plain word ([d25077a](https://github.com/Esposter/Esposter/commit/d25077abd527ae6e0c3e04d2b36c20fccf831b9b))
* **esbabbler:** the sidebar names drafts and sent once, and a stored status message is normalised on read ([a44e251](https://github.com/Esposter/Esposter/commit/a44e251df2b7118e8ed7368214e31dd38e13ff93))
* **infra:** the edge text set and the Brotli set share one db-schema export, which drops .xml ([349c2db](https://github.com/Esposter/Esposter/commit/349c2dbbfda78d0297b63d5c0f282eb9904e3846))
* **messaging:** a padded search is recorded trimmed, so it and its unpadded twin are one history row ([97d9a75](https://github.com/Esposter/Esposter/commit/97d9a752b393091d569289785c66b353ca813844))
* **queue:** a blob deletion names no empty blob name, as its prefix already requires a non-empty one ([8e9a538](https://github.com/Esposter/Esposter/commit/8e9a53887c90f3e9cc6d3d0b2fbc3da65c385c64))

### Features

* **infra:** hosted objects share one public bucket and one custom domain per environment ([36c819d](https://github.com/Esposter/Esposter/commit/36c819d00e6fd970b9d7871f8c0309dbe549df23))
* **oxlint:** the selector-ban lists move to TypeScript, each scoped to its own paths and discovered by the plugin ([d5054e3](https://github.com/Esposter/Esposter/commit/d5054e30e21912f7341c1ce25b50578c51d372e8))

### Performance Improvements

* **lint:** drop the enum rule no code can trip, and fail the lint on a stale disable directive ([17d2f3e](https://github.com/Esposter/Esposter/commit/17d2f3e978caefe453d14a50073ad238bf39fe73))

# [4.16.0](https://github.com/Esposter/Esposter/compare/v4.15.0...v4.16.0) (2026-11-22)

**Note:** Version bump only for package @esposter/db-schema

# [4.15.0](https://github.com/Esposter/Esposter/compare/v4.14.0...v4.15.0) (2026-11-22)

### Bug Fixes

* **esbabbler:** the typing event's username is typed as the name the room shows, which is the display name or the account name ([5ffb19d](https://github.com/Esposter/Esposter/commit/5ffb19ddd513bec38b2350a638d132a01e1fcf44))
* **overlay:** a row's key value in the row versions header is typed as the row holds it, so a thread follow's header confirms its entry ([6677541](https://github.com/Esposter/Esposter/commit/66775412514983636478b51cfb2e5038d2bc9008))
* **overlay:** a settings or favorite write names its row by the user's id, so its header confirms the entry ([89555c2](https://github.com/Esposter/Esposter/commit/89555c25966aaf5faaf3fc21e14e524f43fbe01c))
* **overlay:** a write's header names each row by its primary key, so a role write's header confirms its role entry ([afd05a6](https://github.com/Esposter/Esposter/commit/afd05a6edd69be59bc344bc02ee255d39b7f0bd9))

# [4.14.0](https://github.com/Esposter/Esposter/compare/v4.13.0...v4.14.0) (2026-11-21)

### Bug Fixes

* **calls:** a call names each connection by a fresh participant id, never the caller's auth session ([c567700](https://github.com/Esposter/Esposter/commit/c56770004c0b93d1ac05648ec78a3a821c437868))
* **db-schema:** a blob topic's bucket must be a binding a storage bucket names ([ba42e5e](https://github.com/Esposter/Esposter/commit/ba42e5eb7f97fd60ec1f915cbfc61a6d5fd2621e))
* **db-schema:** a bookmark's path is one of this app's, so a protocol-relative path no longer opens another host in a new tab ([b47550b](https://github.com/Esposter/Esposter/commit/b47550b717473f51ead8136471a11278b6004b38))
* **db-schema:** webhook and app-user soft deletes are listed as overlay tombstone tables, so the purge reaches them ([5d326fe](https://github.com/Esposter/Esposter/commit/5d326fefc2baa550349916f2cfa2045b339d81bc))
* **db:** a blob's key is bounded at R2's key limit, so a long file name's topic publishes ([4152561](https://github.com/Esposter/Esposter/commit/4152561ccd7ab9ea6de5c38339d4653d24dec9df))
* **db:** a procedure's read topics fit one header budget, and a read past it collapses its row topics table-wide ([092813a](https://github.com/Esposter/Esposter/commit/092813a9a60ee8256a6cce5b9663670815e0f245))
* **db:** a read across many objects of one kind collapses to the kind's table topic, which every object's write publishes ([f2acdfc](https://github.com/Esposter/Esposter/commit/f2acdfc622c02fc7bbe67a6e878d64f116d36203))
* **db:** a read past the header's budget collapses its blob and object topics too, a blob to its bucket's root and an object's rows to their table ([5d881db](https://github.com/Esposter/Esposter/commit/5d881db9a3a8ae86f4b753371faff28aec49b04d))
* **db:** the bucket's root is a topic the schema accepts, and the design names the blob topics ([e004f47](https://github.com/Esposter/Esposter/commit/e004f47154eb4303128d6ed63a6c731211bc85f2))
* **esbabbler:** a reaction's add and removal are awaited answers under the version gate ([6a370f8](https://github.com/Esposter/Esposter/commit/6a370f8b349dac09a248e1ab3fff3370b5c38f35))
* **jobs:** a quarantined dead letter expires past a 30-day retention, purged nightly ([7711348](https://github.com/Esposter/Esposter/commit/7711348854871118d66d69dbb92bf5bef4950b7f))
* **lint:** the call's member and union sorts, the schema's keys, the test's expect forms, the comment capitals, the orphaned dungeon type file and the held-resource predicate's check name pass as CI runs them ([a62c157](https://github.com/Esposter/Esposter/commit/a62c157076295a1a8c99f536d424e827a73cb90b))
* **lint:** the room's delete result names null first, as sort-union-types asks ([ec79a69](https://github.com/Esposter/Esposter/commit/ec79a6900211ec0001104b77e3552318040e0973))
* **messages:** an edit takes back the mention counts of the message it replaced, as the room held it at the write ([ed5c43e](https://github.com/Esposter/Esposter/commit/ed5c43ed62a48b6fc656a3a7a77e8d86f104a509))
* **notifications:** a push endpoint must be https on a browser's push service ([82dff0a](https://github.com/Esposter/Esposter/commit/82dff0aecba346e58edf4ab52276a1369f9b19c0))
* **realtime:** a watch is taken only when the server signed the read it names, so a signed-in person watches only the topics their reads were given ([2db1cd1](https://github.com/Esposter/Esposter/commit/2db1cd1586fb1aec27d3e2ed35b9b4f25f9a6ad5))
* **realtime:** TOPIC_WATCH_SECRET is required, and a watch with no signature is refused rather than taken unverified ([8015a18](https://github.com/Esposter/Esposter/commit/8015a18263848b841464c34c5af0c6e71e9c1d48))
* **room:** a deleted room category is a tombstone that a create under its id revives at a higher version, and a removal takes the caller's memberships off it in the same batch ([3e47af2](https://github.com/Esposter/Esposter/commit/3e47af21043362b685e81d8967b96409cf63ce48))
* **room:** a removed membership is a tombstone that a rejoin revives at a higher version, and a join counts its use in the statement that writes the membership ([e166375](https://github.com/Esposter/Esposter/commit/e1663757c0a7d91a2a9906e02d191be4f2d836a2))
* **search:** a repeated search is refused by a unique index, not by a read ahead of the write ([39c03b7](https://github.com/Esposter/Esposter/commit/39c03b7e04a1d410fad78a945408974da66a0aee))
* **web:** a held tombstone past the retention counts as nothing held, so a revived row at version zero arrives as new and its write settles on that arrival ([f90067c](https://github.com/Esposter/Esposter/commit/f90067cb48667194584a27b357d273aa366fd41c))
* **web:** a public read awaits its view count, so the write is published before the read returns and the owner's count is woken ([90a8368](https://github.com/Esposter/Esposter/commit/90a83681781aa7661f8daf718939212ac6ac564b))
* **web:** a removed vote is a tombstone at the version it leaves, and a vote made again revives it at a higher one ([edfafae](https://github.com/Esposter/Esposter/commit/edfafaebcc9608aecb6dfd2dc36bc15d415e11a6))
* **web:** leaving a room takes the person's reminders and scheduled messages for it ([78d1ac3](https://github.com/Esposter/Esposter/commit/78d1ac318e4ac1c182cac345d0f45a439b932ae4))
* **web:** the typed rows the version column reaches carry it, and a row not yet held holds no version ([9fa3fb0](https://github.com/Esposter/Esposter/commit/9fa3fb0e19b6158d5955fc045278dcc9fdb5be5e))

### Features

* **db-schema:** every row carries a version the database raises on each change ([f550858](https://github.com/Esposter/Esposter/commit/f550858a48ff7af1f6fb6007d0f6bfd74bbc0e47))
* **db-schema:** roles, assignments and overrides are soft-deleted, and a re-grant revives its row ([794d3ae](https://github.com/Esposter/Esposter/commit/794d3ae356082b61798bcd159aed5056e7dcc658))
* **db-schema:** scheduled messages and reminders are tombstones, so a cancel or a send leaves a row a reschedule cannot revive ([47c887b](https://github.com/Esposter/Esposter/commit/47c887b2addfad965209c83e21b1ef34dbbd284b))
* **db:** a bucket binding's reads and writes are blob topics, and the blob-state procedures are inferred ([8c24682](https://github.com/Esposter/Esposter/commit/8c2468262e6e013e4ff5c7223dc273fa7500f00b))
* **db:** a column is metadata of a watch and a publish, not part of a topic's name, so an update wakes only the readers of its columns ([24f9df0](https://github.com/Esposter/Esposter/commit/24f9df0fa34ebfb8e7a0770f64615505f0ca674a))
* **db:** a table-wide read names the columns it reads, and an update publishes the columns it sets rather than its table ([65bf9b3](https://github.com/Esposter/Esposter/commit/65bf9b383506aa6b360c84fa5370fca77e8eb043))
* **overlay:** room emoji, invite and webhook stores move to entries and arrivals ([affa52b](https://github.com/Esposter/Esposter/commit/affa52b65906efd35e2b1c09cade10db2cb57ed2))
* **realtime:** a mutation's header names each row it changed by its key and version ([50670f7](https://github.com/Esposter/Esposter/commit/50670f7c158cf2941a3352f9dfbbc751d9189789))
* **web,jobs,realtime:** a membership event and the room's member read carry the membership row at its version ([169873b](https://github.com/Esposter/Esposter/commit/169873bb06bae7eebcdadd408cf82ad985539805))
* **web:** a procedure infers its live topics from the statements it awaits, unless it declares them by hand ([9349e52](https://github.com/Esposter/Esposter/commit/9349e52e18404eb3039997e6bfd7ca3ad625d721))

### Performance Improvements

* **db-schema,jobs,web:** the tombstone purge reads only expired tombstones, through a partial index on each table's deletedAt ([6f26280](https://github.com/Esposter/Esposter/commit/6f26280a4e859b95ff869d121961046dbc06abfb))

# [4.13.0](https://github.com/Esposter/Esposter/compare/v4.12.0...v4.13.0) (2026-11-19)

### Bug Fixes

* **esbabbler:** push reaches every device once notifications are on, and followed threads read as rows that open them ([e6e548d](https://github.com/Esposter/Esposter/commit/e6e548daa207b13d13bcf8c816b8801df28d91f6))
* **jobs:** a room's teardown tells the senders of the scheduled messages it removes ([09fbc02](https://github.com/Esposter/Esposter/commit/09fbc02e11aa28b18f43de8df8a723fedbfdb16e))
* **realtime:** a read's watch is told of a publish made since the read began ([06c5aa9](https://github.com/Esposter/Esposter/commit/06c5aa95a99b70e550a059427e998ad1b90d7bca))
* **web:** the friend requests and friend deletion send no user event, since their lists are kept by the topic ([2b20b09](https://github.com/Esposter/Esposter/commit/2b20b093ea9fdd6f0cfee3828a7da536a99d65e0))
* **web:** the room emoji mutations send no event, since their lists are kept by the room topic ([d3af333](https://github.com/Esposter/Esposter/commit/d3af3330d52e951673f266a80841ace606dd87d6))

### Features

* **db-schema:** a table declares the columns its topics are keyed by, beside its definition ([e6dd7a9](https://github.com/Esposter/Esposter/commit/e6dd7a90cb6817486c137f7ea96b222a1dd15f5b))
* **db:** a write's set names the scope values of the rows it returns, the tables its deletes cascade to, and a secret by its digest ([bd04b17](https://github.com/Esposter/Esposter/commit/bd04b17789017eecae6a482afd63c2bcc6921ad9))

# [4.12.0](https://github.com/Esposter/Esposter/compare/v4.11.0...v4.12.0) (2026-11-16)

### Bug Fixes

* **calls:** a kicked connection's late leave webhook no longer drops its rejoined participant ([f802470](https://github.com/Esposter/Esposter/commit/f80247054199591499aff1e3be61f561b2234b0e))
* **calls:** a revoked session closes on the standalone calls it was admitted to ([8e06c5f](https://github.com/Esposter/Esposter/commit/8e06c5f4fc4810d01865d1954c838508ffabd643))
* **calls:** a revoked session that ends a room call writes its summary ([0623aa9](https://github.com/Esposter/Esposter/commit/0623aa9e91dc1468cfdd05cbc8c42c88b903d5f3))
* CI's lint and coverage reds on ai/queue ([01bb2f2](https://github.com/Esposter/Esposter/commit/01bb2f25a25bdd9fa4e4ffdfb0ad61a56da09f61))
* CI's schema snapshot and bundle record follow the bookmark target and the page primitives ([c5b9ce3](https://github.com/Esposter/Esposter/commit/c5b9ce3a969efce3d3c035ecda9cccd2efa3559c))
* **db-mock,db-schema,functions:** the streams database stays until its last reader moves, and the account tests load again ([86f9cb5](https://github.com/Esposter/Esposter/commit/86f9cb5a280296e687c3b3f6149d931fea1fa7f5))
* **db-schema:** the Cloudflare workload is spelled where nuxt prepare reads it before the packages build ([59977e5](https://github.com/Esposter/Esposter/commit/59977e56f2e848f0676dc753a8b8f594092795b4))
* **db-schema:** the core migration chain keeps upstream's folders, and one migration carries this change's schema ([85f52f8](https://github.com/Esposter/Esposter/commit/85f52f8089b66d2ecfd54faf16e2b2c0ca21d60f))
* **db-schema:** the drizzle config's D1 token reads as an empty string when unset ([7beca77](https://github.com/Esposter/Esposter/commit/7beca77389869301d368303eba653236064796c0))
* **db-schema:** the room object's contract has one person-level delete, and its writes that arm the alarm are async ([d811c70](https://github.com/Esposter/Esposter/commit/d811c703eb80649d8c09f005805b11f9375c49e8))
* **db-schema:** the table factory types its columns with drizzle's ColumnBuilderBase, the one rc.5 exports ([9e65a1c](https://github.com/Esposter/Esposter/commit/9e65a1cffb1d576ad59e9c40d510f3cf36fce0fd))
* **db:** a call is keyed by its thread's root id, and the migration keeps every room call ([e4893fa](https://github.com/Esposter/Esposter/commit/e4893fac34e602cef986ec8041fbe0f4c55a2a5c))
* **db:** a thread follow is keyed by its room's integer thread root id ([5bf9aea](https://github.com/Esposter/Esposter/commit/5bf9aea42c49592909dc8c7491fd5ed914c44de6))
* **db:** creation-ordered indexes key on id, and createdAt stays only where it is a time range ([88c289c](https://github.com/Esposter/Esposter/commit/88c289c4b6f4f1f3bcacbd01e1965b66d776a900))
* **functions:** a webhook delivery writes its message once, under the id the push was accepted as ([c2685f1](https://github.com/Esposter/Esposter/commit/c2685f11592337c5c6b082f0d5743fcc327f0699))
* **ids:** the device, scheduled-message and delivery ids validate as z.uuidv7() ([aa8567f](https://github.com/Esposter/Esposter/commit/aa8567f83cbf0204f98367ad724d0a262f409a39))
* **infra:** no billing alert in the program, since the provider cannot declare the account's spend filter ([96c18ae](https://github.com/Esposter/Esposter/commit/96c18aee9e85b487a9204911f7eb09b7c75f3a80))
* **infra:** the live Azure estate keeps frozen copies of the names the app retired, so the stack builds until teardown ([12617b3](https://github.com/Esposter/Esposter/commit/12617b3b2dd1e59317189110588f35d746946eae))
* **infra:** the user assets buckets delete data export archives after their retention ([0999fa0](https://github.com/Esposter/Esposter/commit/0999fa0544591786d1f83aa5f4b705242be739ce))
* **realtime:** a save leaves out only the tab that made it, not its session ([88dae5d](https://github.com/Esposter/Esposter/commit/88dae5d503f4bd2045eaa8b6fc3f9d100fc03d9b))
* **realtime:** a watch frame names a bounded number of topics, each of bounded length ([1fed796](https://github.com/Esposter/Esposter/commit/1fed7966e5d630c7bae72b385d07634e992924c8))
* **rooms:** a group's departing owner hands it on where its remaining members can see ([4fd9beb](https://github.com/Esposter/Esposter/commit/4fd9bebb9357242739191e8513a7e35abae59395))
* **schema:** a scheduled message and a reminder keep their length bound while refusing empty text ([4655da3](https://github.com/Esposter/Esposter/commit/4655da38ff62b5de6fe2f0c28c266a96dcf5c562))
* **schema:** an upload batch is bounded by one message's attachments, and a null status expiry stays null ([8142523](https://github.com/Esposter/Esposter/commit/814252328989df15b88548297b97a1e05ebe9f48))
* **security:** bearer credentials are 256 random bits, never a uuid ([fa6283b](https://github.com/Esposter/Esposter/commit/fa6283ba5ea84687c1acb1484677aeed90542d4a))
* the value-set casing rule's four relation configs and the game data key map carry its sanctioned disable ([943ba51](https://github.com/Esposter/Esposter/commit/943ba51dd64439861a379fd515e07375a4db5342))
* **validation:** reactions, reminders and participant keys bound their inputs again ([8292f81](https://github.com/Esposter/Esposter/commit/8292f815aa99a7d5cd6ebf61d6028bf807c35bab))
* **webhooks:** a ProcessWebhook job is retried, since the room dedupes it by delivery id ([68e1e4c](https://github.com/Esposter/Esposter/commit/68e1e4c363b5184bf17f91a413fa84d317492a20))
* **web:** the dev server binds the development environment and migrates its local D1 through the dev seed ([90628a1](https://github.com/Esposter/Esposter/commit/90628a121b633f0c393d37bb6e78933177278ece)), closes [nitrojs/nitro#4621](https://github.com/nitrojs/nitro/issues/4621)

### Features

* **app:** a bookmark follows what it points at ([1439aa5](https://github.com/Esposter/Esposter/commit/1439aa551bd9425d311606ccd2bad822a1ed9916))
* **calls:** the server's calls run on RealtimeKit ([a0b3a8f](https://github.com/Esposter/Esposter/commit/a0b3a8f09ecb01add717a8e14b9e316687d186ec))
* **db-schema:** a message's author is set to null when the account goes, and the search index is keyed by message id ([9dde9f2](https://github.com/Esposter/Esposter/commit/9dde9f24adbd0ccbf114a9b5ad78322fff747557))
* **db-schema:** a resource's object lease is a row ([5e516f2](https://github.com/Esposter/Esposter/commit/5e516f2afe45dd9e9c956d1545cf320ba5d08356))
* **db-schema:** every queue message carries its attempt count in its own body ([8b507df](https://github.com/Esposter/Esposter/commit/8b507df0b83842f8fe4b5258d1e68da8bbb48e26))
* **db-schema:** the auth, app, achievement, notification and social tables on SQLite ([fa8dcaf](https://github.com/Esposter/Esposter/commit/fa8dcaf91d7aa7a379cea47e72e0861c47b1e3af))
* **db-schema:** the core D1 database ids are one committed map keyed by environment ([d4638b1](https://github.com/Esposter/Esposter/commit/d4638b16bee71e0ca668db42a25d8307f10ba053))
* **db-schema:** the D1 message tables leave core, their rows now live in the room objects ([ad0dda4](https://github.com/Esposter/Esposter/commit/ad0dda414aa33dbc48828ac87dc290a6defc1556))
* **db-schema:** the message tables on SQLite ([9ecea1c](https://github.com/Esposter/Esposter/commit/9ecea1cca6f169e2b8fa674f68569b1f449d7b29))
* **db-schema:** the messages and their emoji reactions are SQLite tables in core ([a4ebf0f](https://github.com/Esposter/Esposter/commit/a4ebf0fa2831220ab97804ba7bad90892f059197))
* **db-schema:** the resource, storage, user and post tables on SQLite ([194adf8](https://github.com/Esposter/Esposter/commit/194adf8577d2e8b4f4311e9f25e919c88d3c940c))
* **db:** the blob services run on R2 bindings, and presigned urls are signed with the R2 token ([c932e91](https://github.com/Esposter/Esposter/commit/c932e91747cc583efaa0b5741dd5d6da4ba25f83))
* **deps:** uuid's v7 is the one id generator ([dace175](https://github.com/Esposter/Esposter/commit/dace175acce9970f90967fcb4af1f940f90922f2))
* **functions:** a user object tells every tab that a room moved to the top of its list ([f778e1a](https://github.com/Esposter/Esposter/commit/f778e1a5f35e34c9faf4a0b6674dfd743963402d))
* **functions:** room-list events reach members through the room's object and each user's object ([4d3759a](https://github.com/Esposter/Esposter/commit/4d3759a9c1b761d301965a3697d6974d7803953c))
* **functions:** the cutover's reschedule re-arms the TodoList reminders from their content in R2 ([f90da02](https://github.com/Esposter/Esposter/commit/f90da0255547392f895e33b5e9bb64156bde4bb2))
* **functions:** the user object broadcasts the person's own events to every tab they have open ([842d4b1](https://github.com/Esposter/Esposter/commit/842d4b14494674b19af3f7694a9f7fc0ee3a0cf4))
* **functions:** TodoList reminders are rows in the owner's User object, and its alarm sends the due ones ([c1d8feb](https://github.com/Esposter/Esposter/commit/c1d8feb232abc92d252046cdc250e9c25aa965de))
* **infra:** every Cloudflare resource name built by the naming functions ([2f20a53](https://github.com/Esposter/Esposter/commit/2f20a534e08fcf1ec7889926dee5226e9b8d56c5))
* **infra:** one Cloudflare naming rule, environment-first like Azure's, built by a function both Pulumi and the Workers call ([2489d27](https://github.com/Esposter/Esposter/commit/2489d2743afd3782679612e4a1c1df533cec98c2))
* **infra:** spec the Cloudflare program and lay its SQLite foundation ([f579c44](https://github.com/Esposter/Esposter/commit/f579c44ae7ac3ef95d4812c50d2daa6f7ec43529))
* **infra:** the cutover's archive buckets and next.esposter.com staging host are deleted ([3c1d3c1](https://github.com/Esposter/Esposter/commit/3c1d3c1f399408ec836454c8e5303d5293bb4d53))
* **invites:** an invite code is 256 bits from generateSecretToken, not 8 characters ([36c2b45](https://github.com/Esposter/Esposter/commit/36c2b45d7d2ec31074296a41adf5812a8db5a5d8))
* **jobs:** publish to live subscriptions through the server object ([1ab4865](https://github.com/Esposter/Esposter/commit/1ab4865550f9fad1f3e47e9849628cbeabc22ab0))
* **jobs:** scheduled jobs on a Scheduler object, not Service Bus ([ea4fc91](https://github.com/Esposter/Esposter/commit/ea4fc91fe343ce5181f4cff447a4b2e08c5b9ce0))
* **live-queries:** a notification tells its recipient's bell to refetch ([704d9ed](https://github.com/Esposter/Esposter/commit/704d9ed4642eb809442e9b6ac8cea2fbba04a8d4))
* **live-queries:** a procedure declares its topics, or why it has none, in its meta ([3308c32](https://github.com/Esposter/Esposter/commit/3308c32c3077ee1bea672a793fb1e35cf00a73fd))
* **live-queries:** resource and game routers declare their topics, or why they have none ([c634b16](https://github.com/Esposter/Esposter/commit/c634b16467011a9ded457964a1d5a110846907b4))
* **pagination:** one keyset pagination, specified, with its primitives ([46a4599](https://github.com/Esposter/Esposter/commit/46a459987bcff37712bee6099430a8c32671c5d6))
* **program:** a participant's link is stored as its hash and shown once ([21cff53](https://github.com/Esposter/Esposter/commit/21cff53478c7a86e75fcd102bd5e626a5c7f0b17))
* **realtime:** a member's presence is the status the room is sent, which the presence callers already name ([d781e5d](https://github.com/Esposter/Esposter/commit/d781e5df8dddb62845a7bc54ae78cbb28a5c9e13))
* **realtime:** a person's first socket brings them online in their rooms, and a revoked session closes on every object it reaches ([cab239e](https://github.com/Esposter/Esposter/commit/cab239e8b7f62fedc492fba5bc97c445c4885217))
* **realtime:** a room message carries its webhook author's image, and a delete carries its tombstone ([4557c44](https://github.com/Esposter/Esposter/commit/4557c445059dfd7c57671bd1d4371d70ad57f068))
* **realtime:** a room object exports every reaction a user is one of the reactors of, for the data export ([442e55e](https://github.com/Esposter/Esposter/commit/442e55e49ac1477aff7fb224dd74723272981141))
* **realtime:** a thread follow is a topic of its own ([3393dd5](https://github.com/Esposter/Esposter/commit/3393dd5f39dbb8a895350804ab55f6b2ebd82915))
* **realtime:** live queries — topic objects, watch frames, publish on mutation and refetch on invalidation ([6dcbf6a](https://github.com/Esposter/Esposter/commit/6dcbf6a5cb6930c4657d64df2d100e55b906b5f1))
* **realtime:** reminders are rows in the person's object, and the scheduled-job queue, Scheduler and table go ([5f02a8d](https://github.com/Esposter/Esposter/commit/5f02a8d06cbf1d5e9cc49376798f3c27b8b73806))
* **realtime:** the call's participants, knockers and admissions live in its CallObject ([2e0af68](https://github.com/Esposter/Esposter/commit/2e0af68d15c2df21e5166afb788bd9fdfdccb353))
* **realtime:** the room and call contracts close a revoked session, the room reads after a cursor, and a join carries the display name ([d1505b4](https://github.com/Esposter/Esposter/commit/d1505b480df069b9a9c419d2d5f7f8dcf580ccf1))
* **realtime:** the room object's contract takes a message's mentions and read paging by pin ([2ee9db7](https://github.com/Esposter/Esposter/commit/2ee9db77325b676fa7d36edf856cb68f69c451d8))
* **realtime:** the room object's import contract, the cutover's copy of a room's messages, reactions and scheduled messages ([979318e](https://github.com/Esposter/Esposter/commit/979318eca773d5226648a76582679f911e20f52a))
* **realtime:** the room object's message, reaction and RPC contracts, and the search expression is shared ([30a8923](https://github.com/Esposter/Esposter/commit/30a8923689eb2e4bef345b79f143c64416f6b45f))
* **realtime:** the room, call and user events as Zod discriminated unions ([eadb616](https://github.com/Esposter/Esposter/commit/eadb61671f7ec057149af1ad1326fbc042454e11))
* **realtime:** the room, call and user objects as hibernating socket holders ([7dd81ca](https://github.com/Esposter/Esposter/commit/7dd81ca4c64f45a5f6e39088f5551149821764d8))
* **scripts:** realtimekit:provision creates each environment's RealtimeKit app, presets, webhook and token ([0efe968](https://github.com/Esposter/Esposter/commit/0efe9687815c6cac8bb7a64cbd87c6fcc4333ce1))
* the cutover tool is deleted with its routes and the room object's import ([17c54c4](https://github.com/Esposter/Esposter/commit/17c54c455cd3b00d7538f2d47fa9d159647fe116))
* **webhooks:** a webhook's credential is stored as its hash and shown once ([188c260](https://github.com/Esposter/Esposter/commit/188c260f03fff5ca442c310d75cd2c9ae1b5fd9c))
* **web:** message search reads the FTS5 index, and the Azure Search client is gone ([fb1f6c5](https://github.com/Esposter/Esposter/commit/fb1f6c56e990cf501c0821ed3e6d7a8024b82243))
* **web:** rate limits are Workers Rate Limiting bindings, one per limiter ([4844d8d](https://github.com/Esposter/Esposter/commit/4844d8da9e7a908d9685167a691497e17cb94131))

### Performance Improvements

* **rooms:** a thread and a member's messages are read by index ([ca38595](https://github.com/Esposter/Esposter/commit/ca38595e147ee7d9b6822d2ee5c9215c7e3c84f3))

# [4.11.0](https://github.com/Esposter/Esposter/compare/v4.10.1...v4.11.0) (2026-11-14)

**Note:** Version bump only for package @esposter/db-schema

## [4.10.1](https://github.com/Esposter/Esposter/compare/v4.10.0...v4.10.1) (2026-11-13)

**Note:** Version bump only for package @esposter/db-schema

# [4.10.0](https://github.com/Esposter/Esposter/compare/v4.9.0...v4.10.0) (2026-11-12)

**Note:** Version bump only for package @esposter/db-schema

# [4.9.0](https://github.com/Esposter/Esposter/compare/v4.8.0...v4.9.0) (2026-11-11)

### Bug Fixes

* review findings: private manifests carry no keywords and a test says so, the keyword lists drop a term the package does not use and gain h3 and one table-storage spelling, the homepage link has one source, and the skill keeps only the judgement the test cannot hold ([4dc8ba8](https://github.com/Esposter/Esposter/commit/4dc8ba82615a6ae39596866b4075a88e48039628))
* review findings: the haiku gate refuses a quoted property reaching the agent or a constructor and the global alias, ZERO_UUID sits with the other uuid constants, the cache pattern base is an enum, and the docs and skills state the strict v4 plan as planned ([ccfaf0f](https://github.com/Esposter/Esposter/commit/ccfaf0f1d91365fa0d51f9eb811f4ef00b942356))
* the role select schema keeps its fields sorted, and the vite-plus design names the app's build output without citing a path a fresh checkout lacks ([c88d45c](https://github.com/Esposter/Esposter/commit/c88d45c5fd6d344dd34a73ec4fe12ac9cbf2bc03))

# [4.8.0](https://github.com/Esposter/Esposter/compare/v4.7.0...v4.8.0) (2026-11-10)

**Note:** Version bump only for package @esposter/db-schema

# [4.7.0](https://github.com/Esposter/Esposter/compare/v4.6.0...v4.7.0) (2026-11-08)

**Note:** Version bump only for package @esposter/db-schema

# [4.6.0](https://github.com/Esposter/Esposter/compare/v4.5.0...v4.6.0) (2026-11-07)

**Note:** Version bump only for package @esposter/db-schema

# [4.5.0](https://github.com/Esposter/Esposter/compare/v4.4.0...v4.5.0) (2026-11-05)

### Bug Fixes

* **azure-mock:** the mocks refuse a transaction, batch or publish the service caps ([d36d8c1](https://github.com/Esposter/Esposter/commit/d36d8c17e0f120ae265434bff0eaa04a3d80e570))
* **db-schema:** a message writer's undefined field takes the entity's default, so every type's row stores mentions, message and replyRowKey ([0424a6d](https://github.com/Esposter/Esposter/commit/0424a6d6a11aa5f1110a8c38dd6567bf46b2fc32))
* **db-schema:** a room's category is held per member on usersToRooms, and a member files a room only under their own ([54b0f20](https://github.com/Esposter/Esposter/commit/54b0f20f4eed1ab7de40b6303845f3d5ba374ba3))
* **db-schema:** a room's deletion cascades through its search histories by an index led with the room ([56fe650](https://github.com/Esposter/Esposter/commit/56fe6509706023c08dc2c6880955ad00c9efc304))
* **db-schema:** a survey response's participant token is required, since every writer sets it, and its inputs state it ([bddd2f9](https://github.com/Esposter/Esposter/commit/bddd2f92438bc5751443bb3078a0de99ce448298))
* **db-schema:** ResourceTags sorts its imports as the lint rule orders them ([50ee0a0](https://github.com/Esposter/Esposter/commit/50ee0a06511937206c6938f08a5f1f3ac60dd6a9))
* **db-schema:** the foreign keys that reads filter by and deletes cascade through are indexed ([51838fe](https://github.com/Esposter/Esposter/commit/51838fe7044be49c54ccc6670fe24ceb7785d82f))
* **esbabbler:** the message gate refuses a sender whose roles do not grant SendMessages ([61c8ed1](https://github.com/Esposter/Esposter/commit/61c8ed12d29331d649db102c2cfad452b4d9fbd3))
* **web:** the invite landing page reads a room's member count, never its members ([bf10848](https://github.com/Esposter/Esposter/commit/bf10848658bc31327b49178e42318e48e428fa77))

### Features

* **trpc:** the request bounds guard is one shared helper, a format is no length, and the webhook payload is held to it ([f6c36fb](https://github.com/Esposter/Esposter/commit/f6c36fb777be6388ee087e8079da5bff9f0a5ec3))
* **web:** the Whiteboard resource type and the page builder's critique read on the server ([96360f4](https://github.com/Esposter/Esposter/commit/96360f4aaafb4a00b9f832c7f8ecd800b2bc60ad))
* **zod:** a record is capped by its entry count, and the request-bounds guard reads the cap ([f386ee8](https://github.com/Esposter/Esposter/commit/f386ee8bdc9f11fc7ddfaed809818be78c6f710c))

# [4.4.0](https://github.com/Esposter/Esposter/compare/v4.3.3...v4.4.0) (2026-10-30)

### Bug Fixes

* **db-schema:** the project lists the formatter configuration its registry generator imports ([02031a1](https://github.com/Esposter/Esposter/commit/02031a1f2f63c4811463658cbc79d9424035e6b8))
* **db-schema:** the registry generator writes its schema in the formatter's form, through the formatter's API ([9ca8007](https://github.com/Esposter/Esposter/commit/9ca8007246697aade5521cd628289e456cc125e4))
* **db-schema:** the sanitiser runs in a one-argument transform ([2444be6](https://github.com/Esposter/Esposter/commit/2444be619df27e96252e220cac3a42336810d919))
* **db:** the migrate script loads apps/web's env file with Node's own flag, and pnpm dev calls it without a dotenv variable ([0d3f67a](https://github.com/Esposter/Esposter/commit/0d3f67a6e83ec0df40b89e75835ad7a7090e3c59))
* **lint:** oxlint and ESLint are clean again across scripts, genshin-world and the shared packages ([ed206e7](https://github.com/Esposter/Esposter/commit/ed206e7956fb13fb5f022be337bfef8e447c9e01))
* **lint:** the oxlint pass, knip and the typecheck that failed CI's Lint and Typecheck jobs are green ([ee125bb](https://github.com/Esposter/Esposter/commit/ee125bbfa097ffc62a91be52a3ce45012caffeee)), closes [#src](https://github.com/Esposter/Esposter/issues/src)
* **lint:** the scripts, functions and shared packages' findings are fixed, or kept with the constraint that holds ([def559c](https://github.com/Esposter/Esposter/commit/def559c12d5dfe372710fce37138f4d50da71b4b))
* **lint:** the shared, package and test sources satisfy the oxlint rules ([689d2e5](https://github.com/Esposter/Esposter/commit/689d2e55a3eee18570d0bbc2108ecbfce53f8171))

### Features

* **db-schema:** an account is removed with its user, and a user row records its deletion request ([5e9df8f](https://github.com/Esposter/Esposter/commit/5e9df8ffe6a76bca846db93c3f2df89f72480e08))
* **db-schema:** dataExports holds one active export per person ([c4eec65](https://github.com/Esposter/Esposter/commit/c4eec6569ffb26837e59180fc91a2e7bafafe623))
* **db-schema:** dataExports records when each export was requested, so the latest one is the one shown ([b607bb5](https://github.com/Esposter/Esposter/commit/b607bb5162ccece7f4d2f44cc85927adb0fbca72))
* **functions:** a profile image that lands after its account is gone deletes itself ([b81cbf4](https://github.com/Esposter/Esposter/commit/b81cbf49525af3921388b24c8a1299f337010a1d))
* **functions:** DeleteAccount is registered as an EventGrid trigger that parses the account it names and runs the sweep ([e79d743](https://github.com/Esposter/Esposter/commit/e79d7432344542687878190fdd30c919cee0fa99))
* **functions:** PurgeSurveyResources runs the one-time survey purge when one event is published ([b58c1ac](https://github.com/Esposter/Esposter/commit/b58c1ac991b6c7df1058362e68f7c0acc3db534f))
* **infra:** the DataExports container, its seven-day lifecycle rule and each environment's export subscription ([8e9cc98](https://github.com/Esposter/Esposter/commit/8e9cc9809d55c494af3d0b61dcb745f0e7f92cfd))
* **message:** a message upload is reserved against its uploader's allowance, and a forward charges each copy ([ea35a9f](https://github.com/Esposter/Esposter/commit/ea35a9fc3d40101a1539e3ab2a4563ca765073e2))
* **user:** an export request queues once, and its owner-only link is minted for a ready export ([82c28aa](https://github.com/Esposter/Esposter/commit/82c28aa23a1bc48f27c98f8ecc2ff4ce65f0abcb))
* **user:** the data export archive streams into a blob and the handler records its outcome ([c2cac19](https://github.com/Esposter/Esposter/commit/c2cac19d272ef8d4d93bdfb1182b058fb48fbce1))

### Performance Improvements

* **db-schema:** index the room-wide and author reads, bound a comment count at zero ([f02d296](https://github.com/Esposter/Esposter/commit/f02d296c58a30433acf3c12d23b3bdcf75475ae4))

## [4.3.3](https://github.com/Esposter/Esposter/compare/v4.3.2...v4.3.3) (2026-10-22)

**Note:** Version bump only for package @esposter/db-schema

## [4.3.2](https://github.com/Esposter/Esposter/compare/v4.3.1...v4.3.2) (2026-10-21)

**Note:** Version bump only for package @esposter/db-schema

## [4.3.1](https://github.com/Esposter/Esposter/compare/v4.3.0...v4.3.1) (2026-10-21)

**Note:** Version bump only for package @esposter/db-schema

# [4.3.0](https://github.com/Esposter/Esposter/compare/v4.2.0...v4.3.0) (2026-10-21)

### Bug Fixes

* **ci:** lint order, the boolean check name and the shared size snapshot ([f1a07a4](https://github.com/Esposter/Esposter/commit/f1a07a4647bd880d28d3204d44de0c20f9b217cf))
* **ci:** resolve failed release checks ([af5f20d](https://github.com/Esposter/Esposter/commit/af5f20d9c504f97ae8b2f23523cdcad2614deb38))

### Features

* **esbabbler:** filter search by author type ([d8a6a43](https://github.com/Esposter/Esposter/commit/d8a6a43c3ba2404cec290697bb86b1599966de29))
* **esbabbler:** rename room nicknames to display names ([3c8e622](https://github.com/Esposter/Esposter/commit/3c8e622de1c60c47ca9583c053eed5daff1c253a))
* **esbabbler:** support attachment spoilers ([f47215c](https://github.com/Esposter/Esposter/commit/f47215cc6a5f94de1b178f6cdbc044d93a4a91be))
* **resource:** assets are addressed by the hash of their bytes and kept while any version references them ([b3d01bc](https://github.com/Esposter/Esposter/commit/b3d01bc25e785b2e89e5399580111bb502d4e5de))
* **resource:** working-copy asset references under the content save lock ([b7b7cce](https://github.com/Esposter/Esposter/commit/b7b7cce3dd5ba8d1944603ff9a96148d26dfbd47))

# [4.2.0](https://github.com/Esposter/Esposter/compare/v4.1.2...v4.2.0) (2026-10-14)

**Note:** Version bump only for package @esposter/db-schema

## [4.1.2](https://github.com/Esposter/Esposter/compare/v4.1.1...v4.1.2) (2026-10-14)

**Note:** Version bump only for package @esposter/db-schema

## [4.1.1](https://github.com/Esposter/Esposter/compare/v4.1.0...v4.1.1) (2026-10-14)

**Note:** Version bump only for package @esposter/db-schema

# [4.1.0](https://github.com/Esposter/Esposter/compare/v4.0.0...v4.1.0) (2026-10-13)

### Bug Fixes

* **db-schema:** the metadata intersection and the social imports sorted as the perfectionist rules order them ([31547ad](https://github.com/Esposter/Esposter/commit/31547ad0028872edc0a0457e7d6fcf2e49dcdb7a))
* **db-schema:** the user's accounts relation takes the key better-auth's adapter derives for a join to many ([1abd29f](https://github.com/Esposter/Esposter/commit/1abd29fa4446de54e84dd02de4e706060db7d6ab))
* **esbabbler:** a cursor can key on an expression, and a display name has one ([8e5ee02](https://github.com/Esposter/Esposter/commit/8e5ee023400fe659c2e55a640fe1123ffd1da41c))
* **scripts:** the review fixers' lint reds, and the functions and db-schema size snapshots off a fresh build ([e34f33f](https://github.com/Esposter/Esposter/commit/e34f33f06fa4c5a8e17dc08a99a0469d027f56d0))

### Features

* **agent-access:** API keys carry scopes, reads are marked read-only, and an agent's writes name its key ([43ca303](https://github.com/Esposter/Esposter/commit/43ca303b54fe0e3c559d8956b0570e50de0eefe0))
* **esbabbler:** a member's permission overrides are a table, with the migration that creates it ([7e58f58](https://github.com/Esposter/Esposter/commit/7e58f58c4bb147889b33b86b80cca211f173f547))
* **esbabbler:** an override's change reaches the room, and the override read and events are the role path's ([59e1d91](https://github.com/Esposter/Esposter/commit/59e1d91851f40cab69eb567e15384f2a97149ad7))
* **genshin-world:** the save's slices and the Genshin container, each system's slice beside its model ([c67c0cc](https://github.com/Esposter/Esposter/commit/c67c0cc0cd5ca684323872ba92ea6a9e391e1f88))

# [4.0.0](https://github.com/Esposter/Esposter/compare/v3.9.0...v4.0.0) (2026-10-06)

### Bug Fixes

* **esbabbler:** replyRowKey is "" end to end, which a reply count and a notification link both misread ([0512d1b](https://github.com/Esposter/Esposter/commit/0512d1bba6d5f7c989cfd0b7c610a641f1d8bca2))
* repair main's red typecheck, lint and coverage after the trpc-msw input parsers ([36d40ad](https://github.com/Esposter/Esposter/commit/36d40adb66d93bc61d255f6420ee2a3263d2d0a4))

### Features

* **db-schema:** reverse-ticked rowKeys are branded, so a plain string or "" passed as one fails typecheck ([f44ed62](https://github.com/Esposter/Esposter/commit/f44ed62af6d05148d7b31417b8c5637a5ba57a27))
* **resource:** every cross-resource reference is indexed in resourceLinks, read off the content schemas that declare it ([c0c7976](https://github.com/Esposter/Esposter/commit/c0c7976860da310b3143e760f8212c813f23d065))

# [3.9.0](https://github.com/Esposter/Esposter/compare/v3.8.1...v3.9.0) (2026-10-01)

### Bug Fixes

* **db-schema:** the registry generator stops formatting what the formatter now ignores ([d20d401](https://github.com/Esposter/Esposter/commit/d20d401d49e816501550bc0d1e90b37ecb8e711f))

## [3.8.1](https://github.com/Esposter/Esposter/compare/v3.8.0...v3.8.1) (2026-09-30)

**Note:** Version bump only for package @esposter/db-schema

# [3.8.0](https://github.com/Esposter/Esposter/compare/v3.7.0...v3.8.0) (2026-09-30)

**Note:** Version bump only for package @esposter/db-schema

# [3.7.0](https://github.com/Esposter/Esposter/compare/v3.6.0...v3.7.0) (2026-09-29)

**Note:** Version bump only for package @esposter/db-schema

# [3.6.0](https://github.com/Esposter/Esposter/compare/v3.5.1...v3.6.0) (2026-09-29)

### Bug Fixes

* **ci:** repair the reds main 4580dcc left in lint, typecheck and coverage ([d42e489](https://github.com/Esposter/Esposter/commit/d42e4897347f15900a544ce485ffb5edd3e984a0))
* **db-schema:** the notification tables' comments name the notification schema ([3512991](https://github.com/Esposter/Esposter/commit/3512991bab215c68143d8c5ac5da82f22f616754))
* land the rest of the domain-schemas refactor main received only part of ([438321b](https://github.com/Esposter/Esposter/commit/438321bb1315273f23d23dc8ba6bb821a162997d))

### Features

* **web:** agent access — one MCP endpoint for every procedure that opts in, over an API key ([f483d6e](https://github.com/Esposter/Esposter/commit/f483d6ed8ea426d51759bc7c53d5c3b6015d999d))

## [3.5.1](https://github.com/Esposter/Esposter/compare/v3.5.0...v3.5.1) (2026-09-28)

**Note:** Version bump only for package @esposter/db-schema

# [3.5.0](https://github.com/Esposter/Esposter/compare/v3.4.0...v3.5.0) (2026-09-28)

### Bug Fixes

* **db-schema:** another user's row is a PublicUser, so no email reaches anyone but its owner ([7a26fce](https://github.com/Esposter/Esposter/commit/7a26fce783b79eafdfa150c15140a2a9500229c0))
* main's red checks after the develop release ([7978da1](https://github.com/Esposter/Esposter/commit/7978da195a35c9ec60e4d7a99871a20e08b535af))
* main's red typecheck, docs checks, stale test fixture and bundle sizes ([ef7c579](https://github.com/Esposter/Esposter/commit/ef7c579a02a1d104ae37f88ef64cba2c00a23de2))
* **message:** a member posts only messages and polls, and a server-written line never renders as markup ([26d4952](https://github.com/Esposter/Esposter/commit/26d4952f365ac9fa262f1b4e27ea624517684fbd))
* **survey:** a response counts once it is submitted, not from its first answer ([b1eaf81](https://github.com/Esposter/Esposter/commit/b1eaf8116d4bdf7d28c692f7b0a4e0e70baae6e3))

# [3.4.0](https://github.com/Esposter/Esposter/compare/v3.3.0...v3.4.0) (2026-09-26)

**Note:** Version bump only for package @esposter/db-schema

# [3.3.0](https://github.com/Esposter/Esposter/compare/v3.2.0...v3.3.0) (2026-09-26)

### Bug Fixes

* **auth:** an account is unique on its provider and the provider's id ([26fb66c](https://github.com/Esposter/Esposter/commit/26fb66cd3024d503dc28652b9ea020a4c44cca16))
* **ci:** repair the red coverage shards on main ([4c0ddf6](https://github.com/Esposter/Esposter/commit/4c0ddf6c4beba96b52deeca564293763cdc80270))
* **esbabbler:** a read marker of its own, so marking a room unread can no longer reset the slowmode clock ([e23af3c](https://github.com/Esposter/Esposter/commit/e23af3c9b93935515c1653e5ac43561f6d664fb0))
* **esbabbler:** a webhook's message content is sanitized before it is stored ([19542bd](https://github.com/Esposter/Esposter/commit/19542bd70c81033b67680c58f69aa27967aa073f))
* main goes green — a typecheck, two lint reds, four failing tests and two size snapshots ([d3ad39f](https://github.com/Esposter/Esposter/commit/d3ad39fd18fcd6b69cb10dd3733c90afaff5694a))
* repair the red release run on main ([317fc08](https://github.com/Esposter/Esposter/commit/317fc08ff67bd4ca0f5514ca45acb7b64991471f))
* **repair:** the size snapshots, the collector's commands and the docs the release left stale ([4ed8a23](https://github.com/Esposter/Esposter/commit/4ed8a2331995db78e43cd1e3e4c393a2e9db2fd3))
* **test:** the router bounds walk types its flat record again, and the size snapshots follow the strict payload and the parser ([f6702b6](https://github.com/Esposter/Esposter/commit/f6702b60704485b53535ec2df7b90d63116e548e))
* the release's lint and typecheck pass over the tree the window carries ([35bfeab](https://github.com/Esposter/Esposter/commit/35bfeab847b5e2583c013c8fe60734071c24e8fc))
* the release's open findings — unread before a first read, one-sided ranges, a sheet's page, the webhook payload, the token file, xml2js reuse ([07654ff](https://github.com/Esposter/Esposter/commit/07654fff51cef20c20bc4aa30484effe8c707c6f))
* **trpc:** every string and array a procedure accepts has a ceiling, and a test walks the router to keep it so ([d56a848](https://github.com/Esposter/Esposter/commit/d56a848af95b19a74a065e21c25d35d21eaf9e08))
* **virrun, db-schema:** the status trailer helper captures nothing, so it lives at module scope; the schema size moves ([fd124b4](https://github.com/Esposter/Esposter/commit/fd124b4764ba02b500b4861cdb88a79b9cc1c0ba))
* **webhooks:** the payload no longer accepts embeds a message has nowhere to store ([ec14ad2](https://github.com/Esposter/Esposter/commit/ec14ad2a1a759311bad59ebe91a68b85dcf84c9e))

### Features

* **achievement:** Typist goes, since typing stays a query no plugin counts ([bf16d06](https://github.com/Esposter/Esposter/commit/bf16d0609ac73508d728857a6719579abf3127c8))
* **bookmark:** a bookmark keeps the resource type of the page it saved, for the dock to draw as its mark ([2fe22ff](https://github.com/Esposter/Esposter/commit/2fe22ff5cc4ae6476529d317227b4cfe048a1d17))
* **db:** bookmarks — the pages a reader keeps on the dock, following them between devices ([c01630a](https://github.com/Esposter/Esposter/commit/c01630a06000dbe883790b1f24d4bee8dfeb5b6a))
* **lint:** every disable directive states its reason, held by a rule in each linter ([c1ddb8c](https://github.com/Esposter/Esposter/commit/c1ddb8ca2a6471e645345a6f7df1379b95d1d2ff))
* **resource:** read a large document straight from Blob Storage ([505c2b3](https://github.com/Esposter/Esposter/commit/505c2b3d0b68c8b00992ec9c066ce777f6c45e64))
* **resource:** record the hash of the stored content bytes ([85fe0ec](https://github.com/Esposter/Esposter/commit/85fe0ec11b674261a07274cfb22a5f562609c3b7))
* **resource:** store every working copy as a zstd frame ([dfa4be4](https://github.com/Esposter/Esposter/commit/dfa4be418e309f0bf83dbab31cbd57714f908327))

### Performance Improvements

* every awaiting loop overlaps its work or states the shape that keeps it sequential, held by no-await-in-loop ([97c5194](https://github.com/Esposter/Esposter/commit/97c519469ec01364fcd43512096892b67d305461))

# [3.2.0](https://github.com/Esposter/Esposter/compare/v3.0.0...v3.2.0) (2026-09-17)

### Bug Fixes

* **lint:** the type-import split's sort reaches the files the rule change left unsorted ([3f6663f](https://github.com/Esposter/Esposter/commit/3f6663fe2375f654a8c5adfec0cb88fa3f418617))

### Features

* **lint:** consistent-type-imports is on for .ts ([3a425e3](https://github.com/Esposter/Esposter/commit/3a425e330adbd87ae137d5c0ea3502e0d1425b04))
* **resource:** store versions as content-addressed keyframes and deltas ([1a01271](https://github.com/Esposter/Esposter/commit/1a012716c89d09b6746eabe6264427f90c1279ec))
* **sweeps:** the ≥2-consumers rule is enforced — every single-consumer export of packages/shared moves beside its consumer ([5455ae8](https://github.com/Esposter/Esposter/commit/5455ae858d0c1fdad6457e771feab47e2442d61a))

### Performance Improvements

* **sweeps:** the template stems ride the one shingling pass, and the moved bytes land in their size snapshots ([8f20352](https://github.com/Esposter/Esposter/commit/8f203529372fbaec2e57e60c48873a8ef48c763b))

# [3.1.0](https://github.com/Esposter/Esposter/compare/v3.0.0...v3.1.0) (2026-09-17)

### Bug Fixes

* **lint:** the type-import split's sort reaches the files the rule change left unsorted ([3f6663f](https://github.com/Esposter/Esposter/commit/3f6663fe2375f654a8c5adfec0cb88fa3f418617))

### Features

* **lint:** consistent-type-imports is on for .ts ([3a425e3](https://github.com/Esposter/Esposter/commit/3a425e330adbd87ae137d5c0ea3502e0d1425b04))
* **resource:** store versions as content-addressed keyframes and deltas ([1a01271](https://github.com/Esposter/Esposter/commit/1a012716c89d09b6746eabe6264427f90c1279ec))
* **sweeps:** the ≥2-consumers rule is enforced — every single-consumer export of packages/shared moves beside its consumer ([5455ae8](https://github.com/Esposter/Esposter/commit/5455ae858d0c1fdad6457e771feab47e2442d61a))

### Performance Improvements

* **sweeps:** the template stems ride the one shingling pass, and the moved bytes land in their size snapshots ([8f20352](https://github.com/Esposter/Esposter/commit/8f203529372fbaec2e57e60c48873a8ef48c763b))

# [3.0.0](https://github.com/Esposter/Esposter/compare/v2.40.0...v3.0.0) (2026-09-12)

### Bug Fixes

* **auth:** drop the account issuer column and take better-auth 1.7.4 ([47e935e](https://github.com/Esposter/Esposter/commit/47e935e037c0709374bf76bcf28cb78b735b71ed))

# [2.40.0](https://github.com/Esposter/Esposter/compare/v2.39.0...v2.40.0) (2026-09-10)

### Bug Fixes

* **azure-functions:** the bell write is the last step that may fail ([08d5399](https://github.com/Esposter/Esposter/commit/08d5399e7fb1f9c5d2841149851cb22592348310))
* **ci:** the deploy workflow narrows what it fetches and what it is handed ([46f32cc](https://github.com/Esposter/Esposter/commit/46f32cc08dcd50ca2c8a5d7e357e6f68fb449fec))
* **db-schema:** a reverse-ticked rowKey is validated as the countdown it is ([c53b45d](https://github.com/Esposter/Esposter/commit/c53b45d433f576bde3e371431971cd32f08c3cf6))
* **db-schema:** AchievementNames comes back ([dddabcc](https://github.com/Esposter/Esposter/commit/dddabccedb5fe013164e8376d6b168d56045d509))
* **lint:** the three oxlint errors that only the repo-wide run sees ([26af8ef](https://github.com/Esposter/Esposter/commit/26af8efc3f79a676660038edc4ee0558f7e57cb0))

### Features

* **resource:** recovery points accrue, and the toolbar says the work is saved ([ada33bd](https://github.com/Esposter/Esposter/commit/ada33bd74b35238771f545eaaf219aa03ec0ba89))

# [2.39.0](https://github.com/Esposter/Esposter/compare/v2.38.1...v2.39.0) (2026-09-04)

### Bug Fixes

* **azure-functions:** declare the entry point the Functions host loads ([b3a3721](https://github.com/Esposter/Esposter/commit/b3a3721bd388d0787c4d5e483dddccb27f59f431))
* **build:** every package answers the side-effects question ([ecb4dc1](https://github.com/Esposter/Esposter/commit/ecb4dc1d6fb1610cb446fc0560a5ba62dca22f81))
* **ci:** close the oxlint findings and re-record the bundle sizes ([539008c](https://github.com/Esposter/Esposter/commit/539008caa99bb25762b922a049fda526dde833c3))
* **ci:** drain the lint errors and the drifted size snapshots ([a75cea2](https://github.com/Esposter/Esposter/commit/a75cea2c2cdc4376a5351d77ea4962b8abe56a1f))
* **ci:** the checks pass on the tree the snapshot work left ([acd98a2](https://github.com/Esposter/Esposter/commit/acd98a2753b981c618d0632f9950e52f7614a033))
* **ci:** the import order and the three size snapshots catch up with develop ([0cc14ea](https://github.com/Esposter/Esposter/commit/0cc14ea68b9c2a7a7ea1a1e37744fff2bcad19b7))
* **ci:** unbreak the function deploy pnpm 12 broke, and pin the rule ([6c874d2](https://github.com/Esposter/Esposter/commit/6c874d274abeab8072e782838c709f9db86bff7f))
* correct three message-table columns that contradict themselves ([ec9a7c8](https://github.com/Esposter/Esposter/commit/ec9a7c80282b476bef2537978624c35439a4c5d7))
* **db-schema:** name the reverse push subscription relation after its table ([4482c70](https://github.com/Esposter/Esposter/commit/4482c70008fd4c1675fb98f71fb09aff272c840a))
* **emailEditor:** seed the dirty check on load, as every other content store does ([dde2757](https://github.com/Esposter/Esposter/commit/dde2757ecacf59d71d807059eadbbd234e6d58f0))
* **platform:** the storage meter hears the counter its other process moves ([4cf9866](https://github.com/Esposter/Esposter/commit/4cf98664f7ebb9afd4ebccc74a2987d0c7bb7a7a))
* repair the CI fallout from the count column renames ([bbe1c03](https://github.com/Esposter/Esposter/commit/bbe1c035bc81988a32cbe488148b0faf24787a76))
* **storage:** reject a BlobCreated event older than the one already applied ([6ec9ce8](https://github.com/Esposter/Esposter/commit/6ec9ce891ae2cf1a3f2f1ec27b8f78b405891ef5))
* **use-mutation:** superseding a key drops its joinable read too ([385ed67](https://github.com/Esposter/Esposter/commit/385ed67910687a9155dfbbf20a0a702f33cbee28))
* **virrun:** isSnapshotLowerPath is a field, so it keeps its `is*` ([02554e7](https://github.com/Esposter/Esposter/commit/02554e74026ed401fdbe39be7304d0af4636fafc))

### Features

* **esbabbler:** custom call backgrounds in fixed per-user slots ([573cb77](https://github.com/Esposter/Esposter/commit/573cb779ae6b4f70a496c434fdcd78c0128b545d))
* **platform:** every resource type gets revisions it can return to ([ef108dc](https://github.com/Esposter/Esposter/commit/ef108dcc49c4e3a3685d4a0e5de888a5edf9f019))
* **post:** Reddit-style reply trees, with the chain on the row ([d422cd7](https://github.com/Esposter/Esposter/commit/d422cd73faf08b60f7a5612ec1b9684f597149c9))
* **room:** manage a room's invite links, and make ManageInvites mean something ([c6b9541](https://github.com/Esposter/Esposter/commit/c6b9541482c03fced3c0e909e11931d8fd98276a))
* **users:** list and revoke the account's sessions ([bedfeb7](https://github.com/Esposter/Esposter/commit/bedfeb7958de0771ed6b813759ac5224588f02d4))

### Performance Improvements

* **db-schema:** index the unread notification count by its own predicate ([59b96d6](https://github.com/Esposter/Esposter/commit/59b96d6a0f822df4e85832774a1c056a6c33d61b))
* **platform:** a private package emits no declarations ([fa31aa4](https://github.com/Esposter/Esposter/commit/fa31aa4b26d5ba1d3e1573e2d1464990dd9272cb))
* **platform:** the build generates its own barrel, and skips it when it can ([696835c](https://github.com/Esposter/Esposter/commit/696835c457837d8737b8cd09b940dc97577cfc24))

## [2.38.1](https://github.com/Esposter/Esposter/compare/v2.38.0...v2.38.1) (2026-08-23)

### Bug Fixes

* **build:** keep workspace source out of Node's own module loader ([4c3bfdd](https://github.com/Esposter/Esposter/commit/4c3bfddaf246c21f03d103a7aac44c7de9b8f97d))

# [2.38.0](https://github.com/Esposter/Esposter/compare/v2.37.2...v2.38.0) (2026-08-23)

### Bug Fixes

* **invites:** answer the review — lock the room around the pause check, and stop two rollbacks resurrecting dead state ([d287e80](https://github.com/Esposter/Esposter/commit/d287e80c9d5e8649022a768fd921bacf89412563))
* **pagination:** single-flight the appending read ([18a343e](https://github.com/Esposter/Esposter/commit/18a343ee4b3c4f1614b26f5f9cbc76f7e9a9eec0))
* **rbac,moderation:** close the two hierarchy bypasses and answer the review ([3583254](https://github.com/Esposter/Esposter/commit/3583254f9c703b1a78b073078e16cfce55a1db61))

### Features

* **esbabbler:** make a thread a place you work in ([ee35826](https://github.com/Esposter/Esposter/commit/ee3582692730b4806a2453d5cea8523201cf4ecd))
* **esbabbler:** per-room custom emoji ([350c183](https://github.com/Esposter/Esposter/commit/350c18335ae63516a2aa259de1a369481aaf1077))
* **esbabbler:** say what a room permission grants, on the screen that grants it ([2be48ed](https://github.com/Esposter/Esposter/commit/2be48ed007a81216d28591c9e53be749d6776683))
* **invites:** Discord's invite surfaces — a panel that lists and pauses, a dialog that hands over a link ([7f5fdec](https://github.com/Esposter/Esposter/commit/7f5fdecf4e028a9320fd70dea3062c97e05c9927))
* **search:** allow many filters of one type, and add has:file ([6cd4b39](https://github.com/Esposter/Esposter/commit/6cd4b390abfd99b8a6aced9a6ffb5846d4575682))

## [2.37.2](https://github.com/Esposter/Esposter/compare/v2.37.1...v2.37.2) (2026-08-14)

**Note:** Version bump only for package @esposter/db-schema

## [2.37.1](https://github.com/Esposter/Esposter/compare/v2.37.0...v2.37.1) (2026-08-14)

**Note:** Version bump only for package @esposter/db-schema

# [2.37.0](https://github.com/Esposter/Esposter/compare/v2.36.0...v2.37.0) (2026-08-14)

### Bug Fixes

* **build:** stop the shared build preset from squatting on configuration's own build config ([7926319](https://github.com/Esposter/Esposter/commit/792631944592810a2a60eb24184fdd0c3de45555))
* code review comments ([813b854](https://github.com/Esposter/Esposter/commit/813b854939772e4f8600b85116a22dfbe6374d2b))
* **message:** stop votes deleting poll labels and re-following unfollowers ([10a997c](https://github.com/Esposter/Esposter/commit/10a997c546f064774e5ea8b45ab1763d8e817086))
* **platform:** close the storage-quota review findings ([bb01ac6](https://github.com/Esposter/Esposter/commit/bb01ac6a74405af5d71debd46b7a30b5f811c1a2))
* **platform:** correct the residual-quota-gap bound, lock users in a fixed order ([a707ea0](https://github.com/Esposter/Esposter/commit/a707ea05686587a72228e645306e6da317970cc9))
* **review:** address the third round of CodeRabbit findings ([e81f9f5](https://github.com/Esposter/Esposter/commit/e81f9f51cea29190c614ae12632b8fddcbdbef4c))
* **review:** drain the open findings from the last review cycle ([6654740](https://github.com/Esposter/Esposter/commit/6654740f01b802a998a48ebab1c90c6b18e31f70))
* **review:** drain the review findings and clear the root lint gate ([66c8f53](https://github.com/Esposter/Esposter/commit/66c8f53991305944abdd0d1df658229ce5197391))

### Features

* **platform:** enforce per-user blob storage quotas ([d6aab71](https://github.com/Esposter/Esposter/commit/d6aab71ecf5565cf287a63e43cc4e18214f12368))
* **resource-explorer:** add the service menu, with Recent and Favorites as list routes ([cd23cc5](https://github.com/Esposter/Esposter/commit/cd23cc594c2145e10a252e1a1e352eb2e94bee1c))

### Performance Improvements

* **survey:** resolve a participant token from a column, not every program's blob ([0900d47](https://github.com/Esposter/Esposter/commit/0900d4736403f909b1e6efe37acc82ad7a9472cd))

# [2.36.0](https://github.com/Esposter/Esposter/compare/v2.35.0...v2.36.0) (2026-07-30)

### Bug Fixes

* add docs + modifications ([e3b82f1](https://github.com/Esposter/Esposter/commit/e3b82f1284e96089b6376467a155fad28fa1d6dc))
* add missing Note entry to ResourceOwnedTablesMap and dedupe owned-resource lookup ([b05855e](https://github.com/Esposter/Esposter/commit/b05855ea41156488a3a8d49dd68aa4c6d3dc5ae9))
* address code review findings on blob lifecycle and attachment urls ([b6213bf](https://github.com/Esposter/Esposter/commit/b6213bfb0d8f9d8544051da920c0abe2718a5d2c))
* address PR 1004 code review findings ([7d79608](https://github.com/Esposter/Esposter/commit/7d7960882836e1e3bffb7e8ccf46f1e192a05583))
* address PR 1008 workflow review findings ([4f7eb9d](https://github.com/Esposter/Esposter/commit/4f7eb9d09d62c118171462ad487456e3ef01d8db))
* **app:** address PR 1017 CodeRabbit findings, CI failures, and docs mobile nav ([924f963](https://github.com/Esposter/Esposter/commit/924f96330477222b10f94c578c36d2012f0ef4d0))
* clear the remaining confirmed findings from the seam review ([8709cd8](https://github.com/Esposter/Esposter/commit/8709cd8b0687e32fdbec8320bfc0d661c916d043))
* close the blob-delete gaps this review found ([08f6c83](https://github.com/Esposter/Esposter/commit/08f6c830c439fc96010bb94aefa16908b76bf75d))
* close the CodeRabbit findings on the publish/replay cohort ([c8db3a5](https://github.com/Esposter/Esposter/commit/c8db3a5651104c7420d5efc3e6119adb54c5b08a))
* close the defects the develop -> main review found ([2b05608](https://github.com/Esposter/Esposter/commit/2b0560891365eaeade126e5f76ae33ca9982d258))
* close the defects the develop-to-main review found ([494120b](https://github.com/Esposter/Esposter/commit/494120bf742e6946cc347867187f66e91e2d7a91)), closes [#1029](https://github.com/Esposter/Esposter/issues/1029)
* close the develop-to-main review findings ([3f29155](https://github.com/Esposter/Esposter/commit/3f29155a720cebf09405c443aa1f5e0ffbb4f04e))
* code review comments ([a739015](https://github.com/Esposter/Esposter/commit/a739015af42462afb2890c6532220a86b974b1c9))
* comments and snapshots ([2bd05d9](https://github.com/Esposter/Esposter/commit/2bd05d9ac2e6be0304bf06fb569663578fced448))
* **db-schema:** let composite keys use any string-format schema ([1479a45](https://github.com/Esposter/Esposter/commit/1479a45194a7d0f8f3bab0c98be218ec3303b1e8))
* **db:** escape single quotes in Azure OData filter values ([cccc469](https://github.com/Esposter/Esposter/commit/cccc469bdf80374401f32df0b0e6448227254289))
* drop the shared trpc client stand-in and pin the new deletion contract ([484ec54](https://github.com/Esposter/Esposter/commit/484ec54490c136ef2e057e2424ebf651bf980ac0))
* **esbabbler:** address CodeRabbit review findings on PR [#1017](https://github.com/Esposter/Esposter/issues/1017) ([99cc3e3](https://github.com/Esposter/Esposter/commit/99cc3e3e967c92fd9f5203dc01eaf2f34e2cec9f))
* lint ([a267140](https://github.com/Esposter/Esposter/commit/a267140ca8dc8d691db49ca89edd306ceae89faf))
* lint ([a1b7508](https://github.com/Esposter/Esposter/commit/a1b750832f227379d2dc689bf4528122d48fe76a))
* lint and snapshot ([b5b333c](https://github.com/Esposter/Esposter/commit/b5b333c7c437d239207a3926212625c9f8a680d1))
* lint and toctou race ([5af6974](https://github.com/Esposter/Esposter/commit/5af69740326d6e415f96b28a74d4caa6624817da))
* lint develop and refresh package size snapshots ([bb0c40e](https://github.com/Esposter/Esposter/commit/bb0c40e872cdb23e03c9ed7c2931b1479310ed8c))
* **lint:** stop oxlint type-aware hang on useFluidSimulator + clear surfaced errors ([404ced5](https://github.com/Esposter/Esposter/commit/404ced53bd00bb2bbf79d15dc3e5079da8881b20))
* narrow the blob deletion payload instead of reaching through the union ([7198911](https://github.com/Esposter/Esposter/commit/7198911fbbaddb326da30f4195f4b8ab487497fa))
* **platform:** address CodeRabbit review findings on the survey/program surfaces ([1a24f97](https://github.com/Esposter/Esposter/commit/1a24f97570b26b141880b6be69c2c9e02a4bcc9a))
* post-merge integration fallout ([d7f882c](https://github.com/Esposter/Esposter/commit/d7f882cbef6cf79fc4aa781366b27a6bababdb47))
* post-merge integration fallout ([338a728](https://github.com/Esposter/Esposter/commit/338a7280dcca4d5886fae20fb10b63c045da8ade))
* re-mint expiring read urls and de-collide asset clones ([abe7331](https://github.com/Esposter/Esposter/commit/abe7331485d16f4c407c52b6f229051e7a5bc33f))
* record the facts these fixes kept guessing at ([376dbb0](https://github.com/Esposter/Esposter/commit/376dbb0c56b264b4128e3da56377e6d9be5928b1))
* refactor wip ([dd75212](https://github.com/Esposter/Esposter/commit/dd7521242dec77e1d59bdc3f79071bd53f9b7221))
* remove unnecessary lints ([0db3054](https://github.com/Esposter/Esposter/commit/0db3054ddc6808b7cb09912820f66b27d4858450))
* resolve oxlint errors ([d9129c7](https://github.com/Esposter/Esposter/commit/d9129c790a6e01acdba2b769c0b2c8c3907f83d4))
* snapshots ([1fb43ed](https://github.com/Esposter/Esposter/commit/1fb43ede8f60c88b112083c5f01f06c3d8091808))
* snapshots ([881ecb1](https://github.com/Esposter/Esposter/commit/881ecb15f284319aa6867ccb42b7a7269a9cae66))
* snapshots ([c5c64fa](https://github.com/Esposter/Esposter/commit/c5c64fa253d142201bd952b9f7a3a135ba642394))
* snapshots ([1842fc6](https://github.com/Esposter/Esposter/commit/1842fc678909e00dfe32ecaeae3ff373a910321b))
* snapshots ([e55471d](https://github.com/Esposter/Esposter/commit/e55471d43085dd03cc7f0cc8ba7866e09486767c))
* snapshots and options ([e274338](https://github.com/Esposter/Esposter/commit/e2743386cda848caad3377c1b199e7924c2cd0f0))
* snapshots and review wip ([dc3dad0](https://github.com/Esposter/Esposter/commit/dc3dad0c3bb93a3121e82b621a63b2735ff229fc))
* tar exe ([844742b](https://github.com/Esposter/Esposter/commit/844742bf86402f0c95bd30505215e996cc3338a3))
* tests ([97bdc81](https://github.com/Esposter/Esposter/commit/97bdc81353183907175d54eb2e6f7cd2cd863a4f))
* tests and urls ([c857917](https://github.com/Esposter/Esposter/commit/c85791767dbf80fe9c53c25c3b09b567bd44b750))
* update program invites ([3e6f1fe](https://github.com/Esposter/Esposter/commit/3e6f1fe94d0d31eea90fcbbbbd16df84231d1e17))
* wip ([acf6466](https://github.com/Esposter/Esposter/commit/acf6466c3340699b1ef5593a27cd5ac80f1e2049))
* wip ([60a99b8](https://github.com/Esposter/Esposter/commit/60a99b8dde872db6cbc0dd5ac1e006439f3e2881))
* wip ([b02cc3b](https://github.com/Esposter/Esposter/commit/b02cc3b3d3e90cb6215ccbe21d15c9234cadb765))
* wip ([726c18a](https://github.com/Esposter/Esposter/commit/726c18af1b45b2bc4b438d24f255ba1be69c159d))

### Features

* Add process blob deletion handler ([1d66a2c](https://github.com/Esposter/Esposter/commit/1d66a2c6a445de75e285c5ae2629d75d939c13b0))
* Blueprint resource type with deploy and capture ([b70e0d0](https://github.com/Esposter/Esposter/commit/b70e0d07e79068954839dad498513ec265b0030b))
* **db-schema:** add resource favorites, tags, activity log schema ([f7277bf](https://github.com/Esposter/Esposter/commit/f7277bf5db5f78490c5ffd62bab75e6b82c8e2bf))
* **db:** add Note resource_type enum value ([f337b6b](https://github.com/Esposter/Esposter/commit/f337b6b358a02b162d231b1a9369e3686ab0844f))
* **esbabbler:** automod word-filter actions + schema foundation ([1e433fb](https://github.com/Esposter/Esposter/commit/1e433fb42ca71fd0e849020ba37636be863b903a))
* **esbabbler:** consolidate file uploads, add thumbnails, room limits, and files tab ([87acbcf](https://github.com/Esposter/Esposter/commit/87acbcf61dac83023ebe2b98a2e433b2cc1c562a))
* **esbabbler:** thread-follow procedures + auto-follow + reply notifications ([9d5d5c5](https://github.com/Esposter/Esposter/commit/9d5d5c5eeaaefa9348b37b6e6a689876448b1631))
* **infra:** automatic dead-letter replay with attempt cap and quarantine ([4874ab6](https://github.com/Esposter/Esposter/commit/4874ab6677872e4970b54c7c5dfcc2acf5355447))
* **platform:** close the end-to-end survey funnel ([adc0d50](https://github.com/Esposter/Esposter/commit/adc0d50af12103710cbd5a85550d824c38f5deec))
* **platform:** TodoList due reminders ([78089f2](https://github.com/Esposter/Esposter/commit/78089f2475bc87e3070e3db57890d6f4507a282d))
* **resource:** soft delete, favorites, tags, activity log, trigram search ([f741b0f](https://github.com/Esposter/Esposter/commit/f741b0ff4d11082a14be098ab95d3ca9497b06ad))

### Performance Improvements

* **message:** read the create-message gate once instead of rule by rule ([ffa0e59](https://github.com/Esposter/Esposter/commit/ffa0e594d0aa3c7609f51105a4cce7eeade30aab))

# [2.35.0](https://github.com/Esposter/Esposter/compare/v2.34.2...v2.35.0) (2026-07-15)

### Bug Fixes

* add db migrations ([fabe3e0](https://github.com/Esposter/Esposter/commit/fabe3e077cf7c464e278f1870600d6f16b9b8f15))
* db schema ([831c8c1](https://github.com/Esposter/Esposter/commit/831c8c10aeda8a97a6f2b590a523f9edec2515c5))
* dedupe items + fix tests ([e2275f8](https://github.com/Esposter/Esposter/commit/e2275f86a19aa376e6537759cf11bb32f81b67a5))
* docs + skills ([fd274a1](https://github.com/Esposter/Esposter/commit/fd274a1db9f48dc3816a4ab00abe718f377605df))
* enums and arrays ([faa3f2f](https://github.com/Esposter/Esposter/commit/faa3f2fc2d8e7453fead1ba02cb9b0f294b1b70f))
* lint ([b048d55](https://github.com/Esposter/Esposter/commit/b048d55cf7f936c8012587c874607b16caa7f9da))
* lint + sanitize html ([cebc09e](https://github.com/Esposter/Esposter/commit/cebc09e9f1cae9eee5da927ea5b1b49a58455dcb))
* post-merge integration for esbabbler, platform, and posts branches ([a14af16](https://github.com/Esposter/Esposter/commit/a14af16951d55266948f62c378c7490a6854f166))
* snapshot ([1a341c4](https://github.com/Esposter/Esposter/commit/1a341c4e45b737c6550a6c2d1239a6682f0fd0f0))
* snapshots ([9764b23](https://github.com/Esposter/Esposter/commit/9764b23ba8be5cb84229baf997f54ce00c9cef98))
* test bundle size and refactor ([ecd748e](https://github.com/Esposter/Esposter/commit/ecd748e2e964936c9afb3061ae5d57f9bd05547f))
* types and partial lint ([b672a10](https://github.com/Esposter/Esposter/commit/b672a10ba489be55b40c1ef11b6aaef4c7e8f233))
* types and tests ([e4ae90a](https://github.com/Esposter/Esposter/commit/e4ae90a1b0cbd5139b28e9e6ffb53dbd3dea0bdc))
* wip ([cf2c92b](https://github.com/Esposter/Esposter/commit/cf2c92b108efb84bad50e151bb749b9cf3257bf8))

### Features

* dungeons milestone achievements ([4d630a7](https://github.com/Esposter/Esposter/commit/4d630a7a17347d2c1a4f52ef80ed18b25510c925))
* esbabbler mention badges + push-to-talk keybind with release delay ([3cc0602](https://github.com/Esposter/Esposter/commit/3cc060227b201fcac212b11be6d401312a9b5f74))
* **posts:** viewer-scoped likes, feed block filtering, and Hot/New/Top sort options ([72d5932](https://github.com/Esposter/Esposter/commit/72d5932e3f94ea2fd2f43f59b36cf3e830442d18))
* wip ([f7d2acf](https://github.com/Esposter/Esposter/commit/f7d2acf6441b61339c5ba3f099a1ab18e1687166))
* wip ([8789e7b](https://github.com/Esposter/Esposter/commit/8789e7baef6ac9a4730770e6e214f9f48bc997de))
* wip ([d70d22b](https://github.com/Esposter/Esposter/commit/d70d22b1982ce9ed30f1af0fee36f269f8b32312))

## [2.34.2](https://github.com/Esposter/Esposter/compare/v2.34.1...v2.34.2) (2026-07-05)

### Bug Fixes

* tests and types ([67fc659](https://github.com/Esposter/Esposter/commit/67fc6595f40dce01037dee4f1ee5c703b486d26a))

## [2.34.1](https://github.com/Esposter/Esposter/compare/v2.34.0...v2.34.1) (2026-07-04)

**Note:** Version bump only for package @esposter/db-schema

# [2.34.0](https://github.com/Esposter/Esposter/compare/v2.33.0...v2.34.0) (2026-07-04)

**Note:** Version bump only for package @esposter/db-schema

# [2.33.0](https://github.com/Esposter/Esposter/compare/v2.32.1...v2.33.0) (2026-07-03)

### Bug Fixes

* cleanup debug logs ([fa0a35d](https://github.com/Esposter/Esposter/commit/fa0a35daae80aadf3d32745aec9b4e5c165cc614))
* tests and snapshot ([ecf9684](https://github.com/Esposter/Esposter/commit/ecf9684d78fe741545cb785392a5dab40be237c3))

## [2.32.1](https://github.com/Esposter/Esposter/compare/v2.32.0...v2.32.1) (2026-07-01)

**Note:** Version bump only for package @esposter/db-schema

# [2.32.0](https://github.com/Esposter/Esposter/compare/v2.31.1...v2.32.0) (2026-07-01)

**Note:** Version bump only for package @esposter/db-schema

## [2.31.1](https://github.com/Esposter/Esposter/compare/v2.31.0...v2.31.1) (2026-06-25)

**Note:** Version bump only for package @esposter/db-schema

# [2.31.0](https://github.com/Esposter/Esposter/compare/v2.30.0...v2.31.0) (2026-06-25)

**Note:** Version bump only for package @esposter/db-schema

# [2.30.0](https://github.com/Esposter/Esposter/compare/v2.29.0...v2.30.0) (2026-06-24)

### Bug Fixes

* explicit ZodObject annotations for isolated-declaration schemas; self-contained sandbox-runtime bundle ([7bf39bc](https://github.com/Esposter/Esposter/commit/7bf39bcb60235cef870fc1dab9abba66fe313390))

### Features

* Discord-aligned Voice & Video settings + live-call wiring ([6997f2f](https://github.com/Esposter/Esposter/commit/6997f2ffab77643f91827915f5170ecb40601167))
* voice settings polish, screen-share stop + settings buttons ([64c9d23](https://github.com/Esposter/Esposter/commit/64c9d2342aff1bb565c381c53841afe7856597df))

# [2.29.0](https://github.com/Esposter/Esposter/compare/v2.28.0...v2.29.0) (2026-06-21)

### Bug Fixes

* **db-schema:** type roomsInMessage.type select column as RoomType enum ([7691de5](https://github.com/Esposter/Esposter/commit/7691de594eb203388a2261f0b978868da4e154bf))
* tests + remove unnecessary plugin ([420448a](https://github.com/Esposter/Esposter/commit/420448a450ce2056c68566e5da8326dbf1f9b700))
* unifying vitest ([8e3e6bf](https://github.com/Esposter/Esposter/commit/8e3e6bf186a7fecbd3054cf5b9e80e5763d3c8b0))

### Features

* **esbabbler:** DB-backed Discord-style user-settings surface ([b61bf66](https://github.com/Esposter/Esposter/commit/b61bf6649da89c1be1d1c38feef41bfe31c44dda))

# [2.28.0](https://github.com/Esposter/Esposter/compare/v2.27.0...v2.28.0) (2026-06-14)

### Bug Fixes

* cleanup code ([c377566](https://github.com/Esposter/Esposter/commit/c37756616760798a63929f537ae52300a27dbbef))
* code review comments ([3c654a9](https://github.com/Esposter/Esposter/commit/3c654a9376d85ff05d8e69acf372aca775830c6a))
* code review comments ([61cbffd](https://github.com/Esposter/Esposter/commit/61cbffd5767549d1a787bbd3bc0193bfd78733d4))
* lint ([e732b9a](https://github.com/Esposter/Esposter/commit/e732b9a8d6776ad352fc3ebf3b19428fd52f2414))
* lint and types ([dbd2cff](https://github.com/Esposter/Esposter/commit/dbd2cff9011d99d9fd6afa1a855a8a40a56673f7))
* no longer need bigint polyfill ([21c1723](https://github.com/Esposter/Esposter/commit/21c17237a32abe31e1ed30ccf3cca48cf4ac0eed))
* schemas ([f939bcb](https://github.com/Esposter/Esposter/commit/f939bcb5e32119e9cc7f6aebb62780dc61530e3c))
* snapshots and dev env for now ([c774f1c](https://github.com/Esposter/Esposter/commit/c774f1c58f72f5274c74bc97eca204d30bbc09ee))
* snapshots and tests ([9b2a6f2](https://github.com/Esposter/Esposter/commit/9b2a6f2102395a230ef4cd0b1f3a31fe37408c08))
* tests ([3c2a09b](https://github.com/Esposter/Esposter/commit/3c2a09bc8610503f6e2e925c6d4f029e87951c8f))
* tests and cleanup settings ([a0646c4](https://github.com/Esposter/Esposter/commit/a0646c454006cf2c074c5db89ae912e4e3b08876))
* wip ([fb38ad5](https://github.com/Esposter/Esposter/commit/fb38ad5ea5f2bc5fef84aa2fead3df34b262130c))
* wip ([ffb8b3e](https://github.com/Esposter/Esposter/commit/ffb8b3e25832225b6f177e9a8d331ea1bf813f09))

### Features

* Add reminders ([6f5d6b7](https://github.com/Esposter/Esposter/commit/6f5d6b70c233c74140864b5a4cca23df5a186d81))
* consolidate sanitize html to message ([b586502](https://github.com/Esposter/Esposter/commit/b5865027c92744e360110f522b4107df183fece2))
* wip ([4f094da](https://github.com/Esposter/Esposter/commit/4f094da70109cc17533f2e6d70bd995fac477d0d))

# [2.27.0](https://github.com/Esposter/Esposter/compare/v2.26.0...v2.27.0) (2026-06-05)

### Bug Fixes

* cleanup normalize string and add tests ([b5085f6](https://github.com/Esposter/Esposter/commit/b5085f677b00a8a5f705637d43de8dae6c66e4d4))
* code review comments ([f8352e9](https://github.com/Esposter/Esposter/commit/f8352e9303b3c0c224110bfd9b53eafef1c7ed7c))
* lint ([0d26fad](https://github.com/Esposter/Esposter/commit/0d26fadaa55242c04a2848ce2f40aa039a340489))
* refinement ([baa7e90](https://github.com/Esposter/Esposter/commit/baa7e9042946c79f36d562a60dc338affc423347))
* snapshot ([7ae781a](https://github.com/Esposter/Esposter/commit/7ae781a54fdb09bfe998ef544596609ac893c2ee))
* snapshot ([ab17d12](https://github.com/Esposter/Esposter/commit/ab17d1201b2bdee2d46711147b7f1fdb385fe1e8))
* tests + snapshots ([f09b387](https://github.com/Esposter/Esposter/commit/f09b387e51e6b7a6139a4f50189bd4cfcf97302c))
* tests and lint ([59bcf59](https://github.com/Esposter/Esposter/commit/59bcf59310701d7a1b49934bec2217ce3d77fc42))
* types ([cb3ac38](https://github.com/Esposter/Esposter/commit/cb3ac38452ba5c7f0253c4eccfdf9266997e272c))
* types and code review comments ([c01ab87](https://github.com/Esposter/Esposter/commit/c01ab8738a06ae40906b3726052f02e744989799))
* types and migrations ([3cb6145](https://github.com/Esposter/Esposter/commit/3cb6145d43cfb1e046fdf0f589bce9ecad311c3d))

### Features

* Add create unique array schema ([b3787f6](https://github.com/Esposter/Esposter/commit/b3787f68be7b0775fae39da02ca4aa57a60641f5))

# [2.26.0](https://github.com/Esposter/Esposter/compare/v2.25.0...v2.26.0) (2026-06-01)

### Bug Fixes

* add isWindows check ([2b101a5](https://github.com/Esposter/Esposter/commit/2b101a5b8d67bb0751d1c7ef01b0253e6aef8190))
* cleanup packages ([157c130](https://github.com/Esposter/Esposter/commit/157c13093d0967636982c33e2097b76cc18a353f))
* cleanup vitest config to also be shared package ([8c9e5c6](https://github.com/Esposter/Esposter/commit/8c9e5c6a9e2573485c899db3ccaf3b71f0320fe1))
* delete if exists mock ([7515580](https://github.com/Esposter/Esposter/commit/751558025e548c9b63b7fa1279f64a96445209c5))
* format + perms ([5231b9a](https://github.com/Esposter/Esposter/commit/5231b9a3ec19477ee70573477273d7ba312d3659))
* lint and test snapshots to include linux ([2389fbc](https://github.com/Esposter/Esposter/commit/2389fbc9f692c65fcff37f5e4e766af6b3e3f722))
* migrations + types ([444c5e4](https://github.com/Esposter/Esposter/commit/444c5e42213ab207348e07cc5f845f477c50caf2))
* tests ([1f10236](https://github.com/Esposter/Esposter/commit/1f10236637acb9c78de2d2b876534e6474c2f743))
* tests ([f6db3be](https://github.com/Esposter/Esposter/commit/f6db3bec16323874196b7354f2611f7b146edac5))
* types ([a2fa725](https://github.com/Esposter/Esposter/commit/a2fa7257dc13b80c2ce16056b5e561410dada691))
* vitest config ts ([204792c](https://github.com/Esposter/Esposter/commit/204792cec21bf26495477d793f106dbd99f84ce6))
* wip tests ([87dcb4d](https://github.com/Esposter/Esposter/commit/87dcb4db2a8b0b2d3de7d9eca87d6daab9a47056))

### Features

* Add bundle tests + fix up mocking ([b6db055](https://github.com/Esposter/Esposter/commit/b6db055d8d087fc7cc61e3226939d41d8817f730))
* Add create/delete group dms ([649ea22](https://github.com/Esposter/Esposter/commit/649ea2285c47909ce365c5f38b8a1e5fe21cc344))
* Add dts bundle size tests ([dfc255a](https://github.com/Esposter/Esposter/commit/dfc255a50259cc6364b6edd97dcd5403c775aa1d))

# [2.25.0](https://github.com/Esposter/Esposter/compare/v2.24.0...v2.25.0) (2026-05-21)

**Note:** Version bump only for package @esposter/db-schema

# [2.24.0](https://github.com/Esposter/Esposter/compare/v2.23.0...v2.24.0) (2026-05-15)

### Bug Fixes

* calls and cleanup things ([37e883e](https://github.com/Esposter/Esposter/commit/37e883ed639746dd92874586ece2bd2c4686bcef))
* code review comments ([bd48985](https://github.com/Esposter/Esposter/commit/bd48985d5b7be7b293ffacbde1ae72c73bb7b6ef))
* code review comments ([5e9378c](https://github.com/Esposter/Esposter/commit/5e9378c1e7829e24b0bcd522a102834025eff67a))
* code review comments ([67911c7](https://github.com/Esposter/Esposter/commit/67911c7d9edc28d080151799faccaaa53a949ebc))
* lint ([6acddc6](https://github.com/Esposter/Esposter/commit/6acddc6ef48c5d63d2c3ba93e078491fa79dcfc4))
* lint ([32ba662](https://github.com/Esposter/Esposter/commit/32ba662e213f7f784ada82b2badeebed294d4cbe))
* lint ([21f7754](https://github.com/Esposter/Esposter/commit/21f775451c6975f87c6cd7a244053a34abba0f05))
* remove redundant primary keys ([cc08d6d](https://github.com/Esposter/Esposter/commit/cc08d6d31c6ac36f9bc32155e7d65437e9f491b3))
* tests ([ef2fa28](https://github.com/Esposter/Esposter/commit/ef2fa288910a7e5b53651e92a368b411fbbdfe82))
* typechecking and code review comments ([2a85e3f](https://github.com/Esposter/Esposter/commit/2a85e3fe2652b11a563b91e1749a6f1ce38be6dc))

### Features

* add nickname ([074449a](https://github.com/Esposter/Esposter/commit/074449a3d2a8ee58bcd32edb361abde4c19e0fc4))

# [2.23.0](https://github.com/Esposter/Esposter/compare/v2.22.0...v2.23.0) (2026-05-07)

### Bug Fixes

* also make table names camel case, now all namings are aligned ([c504b0e](https://github.com/Esposter/Esposter/commit/c504b0e68c6b5247ef34cb763c86aabd15a1bf64))
* code comment issues ([52e4bfb](https://github.com/Esposter/Esposter/commit/52e4bfb58fa542500f56552f7a1a658a7077d0f6))
* nitpicks ([5f25d3a](https://github.com/Esposter/Esposter/commit/5f25d3af3fe585fd91472320d50ddb5253875ab9))
* regex lint ([c8d3ead](https://github.com/Esposter/Esposter/commit/c8d3eadad12fe7b292fd0f10a864c742d0b65edd))
* relations ([22defa7](https://github.com/Esposter/Esposter/commit/22defa7c4cc42b64c4138b660345657e3c64f36b))
* remaining migrations ([14c864f](https://github.com/Esposter/Esposter/commit/14c864f5b31a0c61544e07bd34ea18bbd9df1af2))
* remove unnecessary bookmarks feature ([cf27594](https://github.com/Esposter/Esposter/commit/cf275943c727cc6f63baa90d7aa8070ebc5f063d))
* slowmode checks etc ([9da9054](https://github.com/Esposter/Esposter/commit/9da905406baf74b2e9670cb78f34e57c1a49b4d6))
* test and migration ([ce03487](https://github.com/Esposter/Esposter/commit/ce03487ae2a7bad1c986876780dcd92e826526d3))
* transforms + types + align skills md ([7da475a](https://github.com/Esposter/Esposter/commit/7da475a6634d312ae299b13960688b61e6494191))
* types ([7c17571](https://github.com/Esposter/Esposter/commit/7c1757190737bd9984e7d3de9f8f963cb247cceb))
* types ([80728a1](https://github.com/Esposter/Esposter/commit/80728a16da11440d4ad4583040a98dd45cb2a7a7))

### Features

* add topic/drafts features ([0818c28](https://github.com/Esposter/Esposter/commit/0818c281d530e4a6fce3eb6e32b2d33d3659b81b))
* upgrade drizzle ([17b9f41](https://github.com/Esposter/Esposter/commit/17b9f41b180ba109382d34e9507ead13cbbb95b2))
* wip ([16aab97](https://github.com/Esposter/Esposter/commit/16aab97be86dead24d438cb654f16e73117e6304))

# [2.22.0](https://github.com/Esposter/Esposter/compare/v2.21.0...v2.22.0) (2026-04-28)

### Bug Fixes

* add back junction table relations ([2631f2d](https://github.com/Esposter/Esposter/commit/2631f2dfbe6d35541b0ae8e7d0e6731a2a5b7633))

* also migrate db checks ([43dfd26](https://github.com/Esposter/Esposter/commit/43dfd26ef51d53f4e3e9f06c9c9c1c983d616c47))

* batch room ids ([e8fc438](https://github.com/Esposter/Esposter/commit/e8fc438c41f3f4d9caeb2c5da0b4ab401837dc2b))

* code review comments ([346b7f9](https://github.com/Esposter/Esposter/commit/346b7f947c18f6a1dc753b530f22be69e74db5b7))

* code review comments ([bc643c3](https://github.com/Esposter/Esposter/commit/bc643c377fee97f8a68ee71c66d7bbd3c9dbdf8d))

* code review comments ([c655535](https://github.com/Esposter/Esposter/commit/c65553551e8cb9561f2b46fa21af2a50827a82cf))

* code review comments ([144d33c](https://github.com/Esposter/Esposter/commit/144d33c40c6a9f643ede58a9922c5defb8742342))

* index names ([bd355d6](https://github.com/Esposter/Esposter/commit/bd355d62e8afafdbdd667745e8592f45ff2f9461))

* lint ([09df7c8](https://github.com/Esposter/Esposter/commit/09df7c8525373de546369ecaca9f6952e3338021))

* lint and foreign keys ([edc697b](https://github.com/Esposter/Esposter/commit/edc697bbf7d9f89fd1d67f4232e63004da84956e))

* lint and review comments ([df9ad6d](https://github.com/Esposter/Esposter/commit/df9ad6d05530f162021e2e754f94e10f37d57db8))

* migration wip ([73268a8](https://github.com/Esposter/Esposter/commit/73268a856748e134bf1866af4bcfd3faf264862e))

* more type issues ([6a468b6](https://github.com/Esposter/Esposter/commit/6a468b6c2b2b0f3579737dcb1c466f394210cf2e))

* move bigintpolyfill ([ce96d0e](https://github.com/Esposter/Esposter/commit/ce96d0e6395ee0939e4a91475975e668c633f237))

* move create mock db ([b024631](https://github.com/Esposter/Esposter/commit/b0246312f69f77e2db4ace0803688b64b3b16304))

* move create mock db back to node build ([46122a8](https://github.com/Esposter/Esposter/commit/46122a8a2fd1083dc9b8b17a561993bc75b557c7))

* name for direct message is null ([61a7af5](https://github.com/Esposter/Esposter/commit/61a7af5c7a34e90549e98b2b9f0e3c749079da76))

* pg table types ([49e7ca0](https://github.com/Esposter/Esposter/commit/49e7ca035936d289bdad23049b78469ae52c26ac))

* pg table types ([b4972cd](https://github.com/Esposter/Esposter/commit/b4972cd5bffd3501e6ff4469ca888819fcddd027))

* refactor things ([3be1176](https://github.com/Esposter/Esposter/commit/3be11767c8d48da3ff66265a4ec3c066380ef51c))

* refactor to relational api ([dd22cd9](https://github.com/Esposter/Esposter/commit/dd22cd9b86434029b93f95575726ea1c07f3c1bb))

* refactors ([582bbfb](https://github.com/Esposter/Esposter/commit/582bbfbfa973c7f7fc944881259df93ab05cf9d0))

* relations ([b08c6aa](https://github.com/Esposter/Esposter/commit/b08c6aa677dd942658c6e7af366bb6a76f0f8ad2))

* relations ([606f1cb](https://github.com/Esposter/Esposter/commit/606f1cbb9f58106485052673e9808d7d78583620))

* remaining types ([56b8b10](https://github.com/Esposter/Esposter/commit/56b8b102d57f3e9a343fe04f80efe9e95a59a187))

* remove now unnecessary todo ([bf4f72d](https://github.com/Esposter/Esposter/commit/bf4f72d344241eafe8f6f452ec3ce0160825f9af))

* renames ([03a7ec7](https://github.com/Esposter/Esposter/commit/03a7ec76f8e24247bbf658885df8377f1778423f))

* room permissions ([1ceae16](https://github.com/Esposter/Esposter/commit/1ceae1644034f52ca9cd0e4ba5e9ffc2da801c3a))

* some lint issues ([6ac5961](https://github.com/Esposter/Esposter/commit/6ac596184c37d1b4ac79298de564541066f01895))

* types ([8d48f18](https://github.com/Esposter/Esposter/commit/8d48f1819894240c85a5e5b43191a95141a92f34))

* types ([9430781](https://github.com/Esposter/Esposter/commit/94307815f5f35b3bcd8e97f953cc01f9a29d895a))

* types ([caf4700](https://github.com/Esposter/Esposter/commit/caf47007ad6bfaada08adca4c7283361e3995d61))

* types ([82fdfeb](https://github.com/Esposter/Esposter/commit/82fdfeb804d2d780aa94ae411d65d2d0bda8d375))

* wip ([7bcd4ec](https://github.com/Esposter/Esposter/commit/7bcd4ecf53bdd44ad7dee8a2fb5a9ec429718a40))

* wip ([821d331](https://github.com/Esposter/Esposter/commit/821d331f5b0301ec37e0a5b6269e64d66fbb07cb))

* zod schemas ([d9eb27d](https://github.com/Esposter/Esposter/commit/d9eb27d957eb704d5b221c7278ace1c6717dbdab))

### Features

* add back users to rooms relations ([811708c](https://github.com/Esposter/Esposter/commit/811708c54c85cd13c37d0c6c1af6da1c53d7731f))

* Add bio ([9ba1709](https://github.com/Esposter/Esposter/commit/9ba17094fdc4456bbc50705e067274960c083795))

* Add roles ([6374285](https://github.com/Esposter/Esposter/commit/6374285474f5aba65309e59e5270ec1ad1816b06))

* Add search history relations ([07d5f2e](https://github.com/Esposter/Esposter/commit/07d5f2e767d13b987a66f9aeafdf1cc4fc0da9e1))

* Add UI ([b09c23d](https://github.com/Esposter/Esposter/commit/b09c23da94ebd67c6382997e58d8d70d9e2aecdb))

* Add user achievement relations ([8ff1f6e](https://github.com/Esposter/Esposter/commit/8ff1f6e50e9c208a71fce04dec37c8cf2f6a8183))

* migrate accounts ([1c61085](https://github.com/Esposter/Esposter/commit/1c61085a1cf933e9aaaa24c142f18efb6cdca472))

* migrate achievements ([ca343c9](https://github.com/Esposter/Esposter/commit/ca343c92cef4e9e093e16d4d8666af959cbc166c))

* migrate app users ([c7053e4](https://github.com/Esposter/Esposter/commit/c7053e45485601ab9bbc2dbb5a716267e93f1001))

* migrate invites ([a126d6b](https://github.com/Esposter/Esposter/commit/a126d6b5636d4ce0eea67593daf342ea9fb59b82))

* migrate likes ([af6b2ce](https://github.com/Esposter/Esposter/commit/af6b2ce9b5bf38393189a772e55c2648f4df6482))

* migrate posts ([50d6075](https://github.com/Esposter/Esposter/commit/50d607537b525f3ad23f792a21f20c4e5cc45f15))

* migrate push subscriptions ([bcc7f9a](https://github.com/Esposter/Esposter/commit/bcc7f9abfe53ec854f317534a08fb1e8c1f25608))

* migrate search histories ([3cfbdab](https://github.com/Esposter/Esposter/commit/3cfbdabf4fa01c4dfe6b03520f75c14be5aa9683))

* migrate sessions ([cbe93bc](https://github.com/Esposter/Esposter/commit/cbe93bcbe3b974f2f1b739764044a97c9d74c64e))

* migrate surveys ([cd98bcd](https://github.com/Esposter/Esposter/commit/cd98bcd8921f5972cf2dea65c8b0559c328895e9))

* migrate syntax for like,post and achievements ([57eaa25](https://github.com/Esposter/Esposter/commit/57eaa25e4870069e16b55d9233fb74d86ecd3bd0))

* migrate user statuses in message ([ffe3408](https://github.com/Esposter/Esposter/commit/ffe34083300de924820139a4898943c277477f96))

* migrate user to rooms in message ([49ee9f2](https://github.com/Esposter/Esposter/commit/49ee9f2fe536592f2c26a02829773e3aeff40e9b))

* migrate users ([52a6899](https://github.com/Esposter/Esposter/commit/52a6899f504f58f31e24b694d79ad14b1cef0420))

* migrate webhooks ([13db264](https://github.com/Esposter/Esposter/commit/13db2645fde13ae4bac6e77fd12ab54d20a65ab0))

* moderation wip ([c9b5310](https://github.com/Esposter/Esposter/commit/c9b5310d50b22ce68fb27d2975fc36ed20494602))

* pull and add relations ([e5ba7bf](https://github.com/Esposter/Esposter/commit/e5ba7bfa7a55390ed0e0f1c4e46ed29866ebc881))

# [2.21.0](https://github.com/Esposter/Esposter/compare/v2.20.0...v2.21.0) (2026-04-15)

### Bug Fixes

* actually include room categories in schema ([9699eb7](https://github.com/Esposter/Esposter/commit/9699eb77e0962a0f8bfc17076499d8e6a87d2c0e))

* cleanup schemas to be non-negative ([db5d026](https://github.com/Esposter/Esposter/commit/db5d026529d7860a74164ed66e478c70c918e896))

* deps + disable unnecessary type args ([13cc22a](https://github.com/Esposter/Esposter/commit/13cc22a02897aa84b7cb637412a64d37aacbe2bd))

* docs ([404622d](https://github.com/Esposter/Esposter/commit/404622dd7447dda768cfd7f53d3a0ed8b84840a4))

* friend req table ([2dc91c8](https://github.com/Esposter/Esposter/commit/2dc91c8778f85f23cc90cdaea0e75bbf7964a80a))

* lint ([9ead58f](https://github.com/Esposter/Esposter/commit/9ead58f7fa5276723753b4dc9c328061ff342bbf))

* relations ([f6bc608](https://github.com/Esposter/Esposter/commit/f6bc60848404aa400f12b4916f026a78151805ef))

* review comments ([7d73920](https://github.com/Esposter/Esposter/commit/7d739208fff3c295296afda42e3dedce484b25cd))

* review comments ([2396844](https://github.com/Esposter/Esposter/commit/23968440ae923c0fd1d1fce3d178eb69c31485c4))

* types ([ea4a525](https://github.com/Esposter/Esposter/commit/ea4a525ca46f0bbec11e23a1b458a5755e164ace))

* user to rooms table ([a0426de](https://github.com/Esposter/Esposter/commit/a0426dea6ca3df478e17cd00525ad3d288f99e45))

### Features

* Add DMs ([d6315b1](https://github.com/Esposter/Esposter/commit/d6315b1a385e9df8bfcc720394bdd666bd6ffd89))

* add friend request notification ([3bbd448](https://github.com/Esposter/Esposter/commit/3bbd448dcc23330bee926215d8ad196ce0388c94))

* Add friends ([9ff1c3e](https://github.com/Esposter/Esposter/commit/9ff1c3e02c6c016d358189b7fe557d48273e54ef))

* Add slash commands ([89d5ffc](https://github.com/Esposter/Esposter/commit/89d5ffce07f42e847f8d37d534174bcd40461c5f))

* implement features + fix lint ([e62cdd4](https://github.com/Esposter/Esposter/commit/e62cdd42a44775ba52e06d57030da740c61e1a7a))

* wip ([7e5afb7](https://github.com/Esposter/Esposter/commit/7e5afb71132ca4db8a2c55bb15916e583095cfd4))

* wip ([efdfaeb](https://github.com/Esposter/Esposter/commit/efdfaeb3ee1b86edf2083dbc1f02fb3338111663))

# [2.20.0](https://github.com/Esposter/Esposter/compare/v2.19.2...v2.20.0) (2026-03-29)

### Bug Fixes

* extends ([a0490c9](https://github.com/Esposter/Esposter/commit/a0490c9ab0829bd91590aed7a5649eec61525167))

* format + fix up some ignores ([6cd632f](https://github.com/Esposter/Esposter/commit/6cd632ff672ad8e0adee51b42cb6f6925f894b96))

* lint ([e2c4dd5](https://github.com/Esposter/Esposter/commit/e2c4dd52af7b1bbbbd3b7eacec95ff9a201d0b57))

* lint ([5a8028b](https://github.com/Esposter/Esposter/commit/5a8028b6d7320ef1b64a3e9be05437d1f20e2e01))

* lint ([36ee460](https://github.com/Esposter/Esposter/commit/36ee460ee9e2df82331b4fd852e4be5a1878cd6e))

* lint ([62401c8](https://github.com/Esposter/Esposter/commit/62401c8447d5401188f849051a54f8fcdb313cbc))

* merge conflicts ([09e04f7](https://github.com/Esposter/Esposter/commit/09e04f7f3c063bf8cb115e1172ae2c53aa95a8ca))

* satisfies ([aeb7b1f](https://github.com/Esposter/Esposter/commit/aeb7b1f12e6775a98d002ce5d7e263874b7875cc))

* types ([5c87276](https://github.com/Esposter/Esposter/commit/5c872765137f747621af219e2987c5d862728432))

* types ([728e6df](https://github.com/Esposter/Esposter/commit/728e6dfa38d44fa104cba6d29e1e02ae4c74b3ec))

* types ([7ce2839](https://github.com/Esposter/Esposter/commit/7ce28397859a6d943f2959f40be7c15a96368ee9))

### Features

* Add oxlint type aware ([eb40e2d](https://github.com/Esposter/Esposter/commit/eb40e2d7da8c606c66053582284264e0fb3a2592))

* migrate to oxfmt ([e7a0212](https://github.com/Esposter/Esposter/commit/e7a0212f9ec18d7193c96cc6069ac6ecf168e8bb))

* switch to tsgo ([1e504b3](https://github.com/Esposter/Esposter/commit/1e504b3a6ce5144dadbdd9bc543018a35e7b6808))

## [2.19.2](https://github.com/Esposter/Esposter/compare/v2.19.1...v2.19.2) (2026-02-05)

**Note:** Version bump only for package @esposter/db-schema

## [2.19.1](https://github.com/Esposter/Esposter/compare/v2.19.0...v2.19.1) (2026-02-05)

**Note:** Version bump only for package @esposter/db-schema

# [2.19.0](https://github.com/Esposter/Esposter/compare/v2.18.2...v2.19.0) (2026-02-05)

### Bug Fixes

* lint ([8de2c97](https://github.com/Esposter/Esposter/commit/8de2c976c7ead4bb24607b7f28a2d50006ab7202))

* lint ([7ace84b](https://github.com/Esposter/Esposter/commit/7ace84b2f3add94d5f555c17d5f3751864f0427b))

* oxlint ([3df2ec1](https://github.com/Esposter/Esposter/commit/3df2ec1ad17f36d77780656e27d3034cd3ac32de))

### Features

* **test:** add message tests ([3673b8e](https://github.com/Esposter/Esposter/commit/3673b8e6f0923a5761c058a333425617e639414d))

* **test:** Add misc tests ([bcd0a9c](https://github.com/Esposter/Esposter/commit/bcd0a9c847f45a4686e126e2a10d5b8a9a704c10))

* **test:** Add some omit tests ([0a44737](https://github.com/Esposter/Esposter/commit/0a44737e9535ed6de24533d40a670e41cdffdd73))

* **test:** add some text tests ([1e251d1](https://github.com/Esposter/Esposter/commit/1e251d1b31a66127e4fb379bed5bc20274cd26b1))

## [2.18.2](https://github.com/Esposter/Esposter/compare/v2.18.1...v2.18.2) (2025-12-10)

**Note:** Version bump only for package @esposter/db-schema

## [2.18.1](https://github.com/Esposter/Esposter/compare/v2.18.0...v2.18.1) (2025-12-10)

**Note:** Version bump only for package @esposter/db-schema

# [2.18.0](https://github.com/Esposter/Esposter/compare/v2.17.0...v2.18.0) (2025-12-10)

### Bug Fixes

* add achievement definitions + only show achievement snackbar for authed users ([458b26a](https://github.com/Esposter/Esposter/commit/458b26afbcc53a9e391bb5380ecfc9437b7c004f))

* add mathwhiz + fix up recursive get props ([294460d](https://github.com/Esposter/Esposter/commit/294460dde615386683fb7bd0de3c5bf0d8e55b90))

* definitions ([e7d2301](https://github.com/Esposter/Esposter/commit/e7d2301406c39b5cfd58e6537dd4f1786f1ffb3d))

* imports ([f953ac2](https://github.com/Esposter/Esposter/commit/f953ac249d0881c59e6dfaf2dc7f0581cb333c13))

* more fixes ([fe2193a](https://github.com/Esposter/Esposter/commit/fe2193ab7831a3b9bc0eab12003f78175417eea1))

* tests ([be2a1be](https://github.com/Esposter/Esposter/commit/be2a1be6c92da786751c3c58cbbbf4da0a671912))

* types ([977d0d1](https://github.com/Esposter/Esposter/commit/977d0d1b2d77756a24381cb7ede390bbd0a36875))

* types ([aada69f](https://github.com/Esposter/Esposter/commit/aada69f31c3e199bd814e013883462b0b7f7fcd5))

* use esm imports ([e583736](https://github.com/Esposter/Esposter/commit/e5837369bff15c20868d9486d93bf5192c48c58c))

### Features

* Add achievement definitions ([97accb3](https://github.com/Esposter/Esposter/commit/97accb397c869a649855cff7b486b6c6a46de8bc))

* Add achievements ([b77aa1d](https://github.com/Esposter/Esposter/commit/b77aa1d74af96d1e1445b94417f798b69464a1e4))

* add activity plugin ([75aab58](https://github.com/Esposter/Esposter/commit/75aab58238f9a64954c2cff870f3a5ffc1536f01))

* Add endpoints for user room settings ([316ccff](https://github.com/Esposter/Esposter/commit/316ccff0a3fb23f701778b1004a1af0bf0d7de34))

* Add more definitions ([4d8e17d](https://github.com/Esposter/Esposter/commit/4d8e17d00457ffe5efcbf2bea10c8e11946446e5))

* Add more definitions ([59623cf](https://github.com/Esposter/Esposter/commit/59623cf708634b9c9c2b7cda75dafde61bf6142c))

* Add notification settings button ([0f49913](https://github.com/Esposter/Esposter/commit/0f49913a0190ea3784e549a0264ef3711d06338c))

* Add procedure type ([b63f37d](https://github.com/Esposter/Esposter/commit/b63f37d1512c5a85265527e209580379f33eebda))

# [2.17.0](https://github.com/Esposter/Esposter/compare/v2.16.0...v2.17.0) (2025-11-03)

### Bug Fixes

* align webhook schema with discord ([1608774](https://github.com/Esposter/Esposter/commit/160877412cbc2f37977e61ac2b4171c6e2f35f72))

* don't send notif to self ([eb5be0d](https://github.com/Esposter/Esposter/commit/eb5be0dece285943425a09199ac6a5a74f701bfd))

### Features

* Add mock queue client ([079340a](https://github.com/Esposter/Esposter/commit/079340a01b61f47cb0ac753cc811de5676dc0e65))

* Add queue pushing ([5bf052a](https://github.com/Esposter/Esposter/commit/5bf052a89762871279ce4c310d11c6060097cf45))

* migrate to event grid instead of storage queue ([6987115](https://github.com/Esposter/Esposter/commit/69871155a7f1114cb62229173c4c70a7f3ce1d81))

# [2.16.0](https://github.com/Esposter/Esposter/compare/v2.15.1...v2.16.0) (2025-10-19)

### Bug Fixes

* add default so it knows it's serializable ([6b48a76](https://github.com/Esposter/Esposter/commit/6b48a76e6121f7e7c5f3f2dbeda07dbb549abd58))

* add test to db-schema ([a97f2d1](https://github.com/Esposter/Esposter/commit/a97f2d1e9a565c7a48ec6209648090836d6930e8))

* assign property ([319d129](https://github.com/Esposter/Esposter/commit/319d1296ca4fdf8fc2d3c8cb7cb6894438802cc0))

* better split between webhook messages and standard messages ([e73a83c](https://github.com/Esposter/Esposter/commit/e73a83c8abdea17047523594507155149d895923))

* cleanup input to grab from payload better ([4bb8d58](https://github.com/Esposter/Esposter/commit/4bb8d58d57f82f6195461dc5af506e24ef3e3508))

* cleanup packages to have peer deps for db-schema ([b5ffa35](https://github.com/Esposter/Esposter/commit/b5ffa35df2c5d61c7eba8104c911b82cd75a4525))

* constructor ([292e9b5](https://github.com/Esposter/Esposter/commit/292e9b502d5af9e951276bda81f72f1bad65d431))

* instantiate class based on type ([c2ca9f7](https://github.com/Esposter/Esposter/commit/c2ca9f7cb55baab5a1f3d3f37645b613b5a57d46))

* make getting env function so it is always latest ([9b11dd5](https://github.com/Esposter/Esposter/commit/9b11dd5e6ec352913050100bd50da0575c6875a6))

* move shared code to db-schema away from server code ([610c70e](https://github.com/Esposter/Esposter/commit/610c70e1b5bbbb831f622877bf35fd0ddb48fa56))

* put back the environments ([3ea1f39](https://github.com/Esposter/Esposter/commit/3ea1f39fe69d86c3c35fd84ec412079e4b013f60))

* rename folder casing ([1ccbd62](https://github.com/Esposter/Esposter/commit/1ccbd629a418bd496c3d3a658250819827891241))

* try test class ([fdf942a](https://github.com/Esposter/Esposter/commit/fdf942a960f58e5dea0ca1eaf3b855c91c688cc8))

* types ([712b162](https://github.com/Esposter/Esposter/commit/712b162a5faeb15a869596792bb48323e1943890))

* types ([ac3f01c](https://github.com/Esposter/Esposter/commit/ac3f01ca3e4a6bbde3c3af12e0efce9b0ac89262))

* webhook entity constructor ([2981a76](https://github.com/Esposter/Esposter/commit/2981a7698f4235f322d3f909b08961651ad29ac5))

### Features

* Add web pubsub ([bf65e17](https://github.com/Esposter/Esposter/commit/bf65e170039e7307b9ec24792176b883206dbeb8))

* Add web push to azure func ([cda5d52](https://github.com/Esposter/Esposter/commit/cda5d529235d8d317fb9cd615969cfd68443e697))

* Add webhook UI ([68db86b](https://github.com/Esposter/Esposter/commit/68db86b98a9faebc666e1f7e86ee7cdcf0115597))

### Performance Improvements

* externalise common packages to minimize space ([62b4756](https://github.com/Esposter/Esposter/commit/62b475665ee55ec26f6a698c97df8bd60dd31723))

## [2.15.1](https://github.com/Esposter/Esposter/compare/v2.15.0...v2.15.1) (2025-10-10)

### Bug Fixes

* schema ([6869f80](https://github.com/Esposter/Esposter/commit/6869f80e081eb0e3c594c500b81b6d2733d460bc))

* split to db-schema pkg that is browser-friendly ([549fcac](https://github.com/Esposter/Esposter/commit/549fcacfe755039fb2a85e17baaa11f2ddfc6d4f))
