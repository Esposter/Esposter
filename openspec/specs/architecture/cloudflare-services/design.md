# Cloudflare Services

Which Cloudflare services the app runs on, what each one owns, and which package reaches it. The app is one stateless web Worker, one realtime Worker that holds the live objects, one jobs Worker that consumes the queues, D1 for every relational row, R2 for every file, and Durable Objects for the state that is live: a room, a call and a person.

## Service map

| Service                   | What it stores or does                                                                                                                                                                                | Primary access point                                     |
| :------------------------ | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------- |
| **Workers**, web          | Serves SSR, tRPC over HTTP, the webhooks and the MCP route from any isolate. Holds no state between requests                                                                                          | `apps/web/configuration/nitro.ts`                        |
| **Workers Static Assets** | Serves the built client bundle without invoking the Worker                                                                                                                                            | the web build's output                                   |
| **Workers**, realtime     | Exports the four realtime objects and nothing else                                                                                                                                                    | `apps/realtime/src/worker.ts`                            |
| **Workers**, jobs         | Consumes the queues and runs the nightly purges on a Cron Trigger                                                                                                                                     | `apps/jobs/src/worker.ts`                                |
| **D1**                    | The `core` database: every relational table, and the typed tables for the moderation, resource activity, survey and program rows                                                                      | `apps/web/server/db/index.ts`                            |
| **R2**                    | One bucket per storage container: profile images, message attachments, resource content and snapshots, save files, public game data                                                                   | `packages/db-schema/src/models/storage/StorageBucket.ts` |
| **Durable Objects**       | `RoomObject`, `CallObject`, `UserObject` and `TopicObject`, exported by the realtime Worker: one per room, call, person and topic, each holding its live state, and all but `TopicObject` its sockets | `apps/realtime/src/durableObjects/`                      |
| **Queues**                | One queue and one dead-letter queue per job, fed by the web Worker, the objects and R2's object-create notifications, and consumed by the jobs Worker                                                 | `packages/db-schema/src/models/queue/QueueJob.ts`        |
| **Cron Triggers**         | The nightly purges of deleted resources, of overlay tombstones and of quarantined dead letters, on the jobs Worker                                                                                    | `apps/jobs/wrangler.jsonc`                               |
| **RealtimeKit**           | Audio and video for calls: the SFU, TURN and signalling, with participant webhooks back to the web Worker                                                                                             | the [calls](../../esbabbler/calls/README.md) pages       |
| **Miniflare**             | The D1, R2 and Queues bindings in tests, with no account needed                                                                                                                                       | `packages/db-mock/src/services/createMockDb.ts`          |

Every binding comes from `cloudflare:workers`'s `env`. A helper reads its binding when it is called (`getBucket`, `getJobQueue`, `getUserObject`, `consumeAddressRateLimit`), not once at load. The exception is the D1 `db`, built once at module scope from `env.CORE` in `apps/web/server/db/index.ts`; the jobs Worker builds its own on first use in `apps/jobs/src/services/shared/getCoreDatabase.ts`. A test passes Miniflare's bindings by having `createMockDb` copy them into the `env` stand-in.

The web Worker resolves a package the way wrangler's own bundler does, by the `workerd`, `worker` and `browser` conditions (`exportConditions` in `apps/web/configuration/nitro.ts`), in the build and under `nuxt dev` alike. Vitest runs the app in Node instead, where msw intercepts Node's own requests, so its suites keep the Node builds: under `browser`, msw's interceptors resolve their Node entries to nothing. A Worker is a web runtime, so a package that ships a browser build and a Node build is given the browser one. Nitro's `cloudflare_module` preset names `workerd` and `worker` alone, which handed cheerio, reached from mjml through juice, its Node build. That build imports undici, whose HTTP parser compiles WebAssembly at load, which the Workers runtime refuses. The rejected alternative was stubbing the one package out, which would leave every other package a Worker imports on its Node build.

Under `nuxt dev` the app runs in Nitro's Miniflare runner, which binds the development environment's D1, buckets and rate limiters from `apps/web/configuration/wrangler.ts` but drops the bindings to the realtime Worker's objects, since they name another script, and Nitro passes no Miniflare options through to bind them again ([nitrojs/nitro#4621](https://github.com/nitrojs/nitro/issues/4621), our case in [its comment](https://github.com/nitrojs/nitro/issues/4621#issuecomment-6907847372)). Pages render and read their data locally, and live sockets, presence and calls work only in a deployed environment. Cloudflare's own tools reach another Worker's objects locally through the dev registry, which a Nitro option passing Miniflare's options through would make available here.

The Workers share one compatibility date, the one `apps/web/configuration/compatibilityDate.ts` exports, and each Worker's `wrangler.jsonc` carries it. No wrangler file sets `nodejs_compat`: that date implies it, so every `node:` module the server imports resolves without the flag. Only the development server sets `legacy_module_registry` (`apps/web/configuration/nitro.ts`, in development alone), because Nitro's dev runner asks for the latest compatibility date, where workerd defaults to the new module registry and the runner's loader fails on it.

## Where each kind of data lives

| Data                                                                                   | Holder                                      | Why there                                                                                                                   |
| :------------------------------------------------------------------------------------- | :------------------------------------------ | :-------------------------------------------------------------------------------------------------------------------------- |
| Users, rooms, members, roles, bans, invites, friends, posts, resources, call sessions  | D1 `core`                                   | Relational, queried across owners, joined and foreign-keyed                                                                 |
| A room's messages, reactions and full-text search                                      | that room's `RoomObject`, in its own SQLite | The one data set that grows without bound, read almost only inside its room, and written with the sockets that broadcast it |
| A call's participants, knockers and admissions                                         | that call's `CallObject`, in its storage    | Live state for the life of one call                                                                                         |
| A person's sockets, sent-message index, scheduled-message index and TodoList reminders | that person's `UserObject`, in its storage  | Live state for one person, across their tabs                                                                                |
| Files: attachments, profile images, resource content, save files, public game data     | R2, one bucket per container                | Bytes with no query; a public bucket is served on a custom domain                                                           |

A new feature picks D1 when it holds relational or queryable data. It picks an object's SQLite only for message-like data that belongs to one room, and an object's storage only for live state that belongs to one call or one person.

## Live state

Four Durable Objects, exported by the realtime Worker, hold live state. The first three each own the sockets viewing it, and `TopicObject` holds the watchers of a topic and reaches them through their user objects:

| Object        | One per                                                                                                                                    | Owns                                                                                                                                                                                                 | Its sockets                                                           |
| :------------ | :----------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------- |
| `RoomObject`  | room                                                                                                                                       | messages, reactions and search in its SQLite; scheduled messages; the members online in the room                                                                                                     | everyone viewing the room                                             |
| `CallObject`  | call session                                                                                                                               | participants, knockers and admitted maps; the call's start time; the RealtimeKit participant map                                                                                                     | everyone joined to or knocking on the call                            |
| `UserObject`  | person                                                                                                                                     | the person's sockets across devices; their sent and scheduled indexes; their TodoList reminders; their online status                                                                                 | every signed-in tab of the person                                     |
| `TopicObject` | one topic, named as the [live topics design](../../../changes/archive/2026-11-20-architecture-inferred-live-topics/design.md) names topics | the users watching it with the columns each reads, as storage keys; its last publish time and the columns published since its alarm; and the invalidations a publish or a late subscription triggers | none; it invalidates each watcher through that watcher's `UserObject` |

A socket is accepted with the WebSocket hibernation API under tags for its user, session and device, and one carrying its session's expiry: a socket idle past that expiry is closed with code 1008 when a write next reaches it, since no read deletes the session row to close it. An object is evicted while no message is in flight, so an idle socket costs no duration, and a broadcast is a loop over the sockets a tag names, writing one JSON frame each. Every frame is a member of a discriminated union declared once in `packages/db-schema/src/models/realtime/`: `RoomEvent`, `CallEvent` or `UserEvent`. The objects write those types and the client reads them. Queries and mutations stay on tRPC over HTTP; there are no tRPC subscriptions and no in-process emitters. A tab's mounted queries are watched through `watch` and `unwatch` frames it sends up its own user socket. A `watch` is one read: the server time it began, the signature the server made over it for the person who read it, and the topics it named with the columns each reads, at most `MAX_READ_TOPICS` of them, each id at most `TOPIC_ID_MAX_LENGTH` long. The user object takes a watch only when its signature covers the frame's topics, was made for that person and names a read that began within `TOPIC_WATCH_MAX_AGE_MS`, so a frame naming a topic its read did not is refused whole. An `unwatch` names the topics no tab of the person watches any more, at most `MAX_FRAME_TOPICS` of them, and a larger set goes over several frames. The topic's object checks a `watch`'s time against its last publish before it waits for the next one. The web Worker signs each signed-in query's topics into its response header, and the realtime Worker checks them with the `TOPIC_WATCH_SECRET` both Workers hold ([signed topic watches](../../../changes/archive/2026-11-20-architecture-signed-topic-watches/design.md)).

A client holds at most three sockets: the user socket on every signed-in page, a room socket while a room is open, and a call socket while in a call. The web Worker opens each at `/ws/user`, `/ws/room/:roomId` or `/ws/call/:callSessionId`:

```mermaid
flowchart TD
  C["client socket"] --> W["web Worker, the socket route"]
  W --> A{"session, and membership or call admission, read from D1"}
  A -->|"refused"| R["no socket"]
  A -->|"allowed"| F["upgrade forwarded to the owning object"]
  F --> O["object accepts it under user, session and device tags"]
```

The Worker authorises against D1, because the relational tables live there, and then forwards the upgrade with the verified identity in headers only the object reads. The object trusts the identity its caller passes, and only the two Workers can reach it.

Who hears what follows from who holds the state. A person is online while their `UserObject` holds a socket. Its first socket attaches the person to each of their rooms' objects, and its last close detaches them, so a room knows its online members without a query and fans room-level events out only to them. A room's events reach its viewers, and the room-level events (renames, joins, leaves, mention counts) reach the online members' tabs through their user objects. A call's events reach the call's sockets. A revoked session closes its sockets on every object it reached. A departure, a leave or a removal alike, awaits the room object's `removeMember` before its `leaveRoom` event goes out (`announceRoomMemberDeparture`), so the online members the event reaches are the ones who stayed and the leaver's sockets on the room are closed before anyone is told. The order costs the others one call to the room's object before their lists prune the leaver, and it cannot fail the departure, since a rejected removal is logged and the announcement still goes out; announcing first would send the event to the leaver's room sockets as well and leave them in the online list until the removal lands, so the removal stays first. What the order costs is measured by [`RoomObject.bench.ts`](../../../../apps/realtime/src/durableObjects/RoomObject.bench.ts), whose committed [report](../../../../apps/realtime/src/durableObjects/RoomObject.bench.md) holds the figure: in this measurement the awaited `removeMember` takes about one to two milliseconds, for a member with two devices leaving a room of fifty online. The bench times the call through `getObjectStub`, the wrapper every caller reaches an object by, over a local namespace standing in for the `ROOM` binding, so the object's own `invoke` is the one entry the call reaches. This is a local measurement in the test process: no network, no Worker runtime in the path, and the object is not run under Miniflare. The room object is constructed in-process over the mock state the object tests use, its user and topic objects are stand-ins that answer at once, and Miniflare supplies only the D1 binding the constructor takes, which a removal never reads. Production awaits more than the bench does. It adds the call from the web Worker to the room object's location over the network, and the room's own awaited calls to the leaver's user object, which removes their reminders in that object's SQLite, and to the topic objects its writes publish to, which the write waits on. The bench answers those at once, so the figure is the room's work in this process and excludes the network, those object-to-object hops and the writes they do. A change to the figure is the reason to revisit the order.

## Topic publishes

No procedure or object declares its live topics. They are inferred from the statements that run. Every statement a request, a job unit or an object awaits is recorded, and each invocation answers two sets:

- **The read set** of a query, from the recorded statements' builders. The walker names the topics each read came from: `table:col=value` for each scope equality, for each value a list over a scope column names (an `IN` list, or the JSON array list `inJsonArray` binds, which is read as the IN list it stands for, so a list of n values is n topics), and for each row a join reaches through a scope column, and `table:*` for a table no such value names. A condition under a `not` or in a branch of an `or` filters its table instead, so a list there, and `notInJsonArray`, name no value. Each topic carries the columns the statement references in its table, and a blob read names its key. An object's reads come back from its `invoke` in the same form. The set rides the query's topics header with the time the read began. The topics a procedure merges for its header are held to `MAX_READ_TOPICS` = 64, a header's budget of about 5 KB at about 80 bytes an encoded topic: past it, the topics with a coarser form collapse to it, the largest group first, until the count fits (`fitTopicsBudget`, in `inferTopicsMiddleware`): a row topic to its table's `table:*`, an object's row topic to its table's `room/<id>:table:*`, and a blob topic to its bucket's root `<binding>:`, the empty key every write to the bucket publishes. Last, past the budget still, the object table topics of one kind collapse across its objects to the kind's table topic, `room/*:table:*`, so a read over many rooms, calls or people is one topic. Each coarser topic is published by every write it groups, so the collapsed read wakes for each write its topics would have woken it for. A kind's topic has no coarser form and stays whole, so a read whose kind topics alone still exceed the budget keeps them all.
- **The write set** of a mutation, a job unit or an object call. The recorder adds `RETURNING` to each write that does not ask for one, so each row the write changes is named by its scope values after it. An update that moves a row out of a scope value also reads the values the row held before it, and a delete reads the rows its foreign-key cascade reaches at every depth, so the children it removes are named too. The cascading child tables publish their table-wide topics. An object's write also publishes each table-wide topic of its own tables under its kind, `room/*:<table>:*`, the topic every object of the kind publishes beside its own, so the budget's last step can collapse a read across many objects to it, and a write in an object no read names still wakes that read. The cost is one more topic per table a write changes, and each such publish is awaited by its write. The kind's topic is one `TopicObject` shared by every object of the kind, so a collapsed read is woken by a write to that table in any of them, and its watchers see every such write, not only the one they would have named. The topic names no room and carries no rows, and a watch of it is taken only as a read the server signed for that person collapsed to it, so a signed-in person learns when a write reaches that table in some object of the kind only through a read of their own. Only a read the budget collapses watches it. A write's set is published once it settles, whether it succeeded or not, so a write that landed before a failure still reaches its watchers.
  Each entry point records its own statements:

- **The web Worker** wraps each request's D1 handle in a recorder. `inferTopicsMiddleware` (`apps/web/server/trpc/middleware/inferTopicsMiddleware.ts`) merges the request's reads into the topics header, held to the header's budget, and publishes its writes through `publishTopicsBestEffort`. The auth instance writes through the request's recorded handle when a recorded procedure runs.
- **A presigned upload** lands in R2 without the binding, so its PUT records no write. Where a watched read lists or reads the key, the procedure that confirms the upload names the key through `confirmBlobUpload`, which publishes it as a put's topics are published: the call background's `confirmCallBackgroundUpload` is the one such flow. The other presigned uploads have no watched read of their key. A confirm that writes a row wakes the readers of that row, and a staged or asset key is read only inside its own mutation or by a one-off query.
- **The jobs Worker** runs each queue message, and each nightly purge, as one unit under `runUnit`, which publishes the unit's writes best-effort, including the writes of a unit that failed.
- **A realtime object** exposes one entry, `invoke(method, args)`, which runs its RPC method and the alarm in an invocation scope with its own handles recorded. It answers `{ readSet, result, writeSet }` and publishes the writes itself, best-effort. Rows an object owns name the object, so `room/<roomId>:messages:*` wakes no watch of another room.
- **A caller of an object** reaches it only through `getObjectStub` (`packages/db/src/services/realtime/getObjectStub.ts`), which runs each RPC call through `invoke` and returns the call's read set to the caller's request. A lint ban (`oxlint/restrictedProperties.ts`) names a namespace with `idFromName`, `idFromString`, `newUniqueId` or `getByName` nowhere else, so no call can skip the invocation.

Each topic a write publishes goes to its `TopicObject`, which arms one alarm per window, so a burst of writes reaches each watcher once. The alarm invalidates each watcher whose stored columns meet the columns published, by the wake rule in the [live topics design](../../../changes/archive/2026-11-20-architecture-inferred-live-topics/design.md) (its Columns section), through that watcher's `UserObject`, which sends an `invalidate` frame to each of the person's tabs watching the topic. A tab then runs its query again.

A wake check, which runs only in tests, holds this to account. After each write it reruns every recorded read of a suite and fails when the write changed an answer that no topic the write published woke. The web and realtime suites each run it.

The Topic objects exist only inside the realtime Worker, so tests stand in for their binding with a fake in `@esposter/db-mock`. `mockTopicNamespace` records each publish in `MockPublishedTopics` with the columns it named, and a suite reads that record through `getMockPublishedTopics` for the names alone. `bindMockTopicNamespace` writes the fake into the `env` stand-in; the web and jobs setup files call it inside the mock of the module that publishes, so a file that never publishes loads none of it. A jobs suite that replays a reader's statements against the recorded publishes does so through a helper of its own, since the recorder comes from `@esposter/db`, which devDepends on db-mock.

```mermaid
sequenceDiagram
  participant W as writing Worker or object
  participant T as TopicObject
  participant U as UserObject
  participant C as client tab
  W->>T: publish the topic with the columns the write changed
  T->>T: one alarm per window, wakes each watcher whose columns meet them
  T->>U: invalidate the topic, for each woken watcher
  U-->>C: invalidate frame to each tab watching it
  C->>C: the watching query runs again
```

## Row versions and tombstones

Every row the server holds carries a `version`, a non-negative integer the database raises on every change and never lowers. One definition, `createVersionSchema` (`packages/db-schema/src/createVersionSchema.ts`), gives the column to the D1 metadata and to each realtime object's tables, so every table has it the same way. An insert takes the default of zero. The increment is the column's update function, embedded in the statement as SQL, so the database raises the version inside the statement that makes the change. A write that names a version sets it, so no writer names one. The placeholder a client draws before the server answers carries `NO_ROW_VERSION`, which is below every stored version.

A **tombstone** is a row whose deletion has set `deletedAt` and raised its version. It stays in its table, so a read or a write answer that arrives later at an older version loses to it. Revival is an upsert whose conflict branch clears `deletedAt`, so the revived row continues the count and never restarts it while its key exists. The tables that hold tombstones are listed in one registry, `OVERLAY_TOMBSTONE_TABLES` (`packages/db-schema/src/generated/schema.ts`), read off the D1 tables under `schema/` whose definition calls `createTombstoneIndex`, and every statement that decides from one of them takes live rows only, through the live-row helpers. A read returns its tombstones within its scope, so a reader holding a live row learns of the removal, and absence in a read never removes a row.

Tombstones are kept for seven days, `TOMBSTONE_RETENTION_MS`, and then removed:

- The nightly purge on the jobs Worker's Cron Trigger removes each registry table's tombstones past the retention, one table at a time (`apps/jobs/src/services/tombstone/purgeExpiredTombstones.ts`). It publishes no topic, since a tombstone is hidden from every read.
- Each room and user object removes its own scheduled-message tombstones in its alarm, which is armed at the oldest tombstone's expiry. A call object has no alarm, so it removes its participant tombstones at its next write.
- A client forgets a tombstone it holds at the same age, so a key the purge removed starts again at version zero on the server and on the client alike.

**The mutation header names the rows a write changed.** `inferTopicsMiddleware` (`apps/web/server/trpc/middleware/inferTopicsMiddleware.ts`) answers a successful mutation with one row-versions header entry per row the write changed, carrying the procedure, the row's table and key, and the version the write left it at. The key is the row's primary key, the fields the overlay holds the row by, each value typed as its column holds it (a number key stays a number), so a header row and an entry name the same key with no mapping between them. A table no topic names is untracked and names no row, and a row whose primary key holds a credential names none, so a credential never reaches the header. The recorder's `RETURNING` supplies each row (`getWriteRowVersions`). A write that changed more rows than `MAX_WRITE_ROW_VERSIONS` names none, which keeps the header at about the topics header's budget however many rows a bulk write changes, and a failed mutation names none. The client reads the header through `rowVersionsLink`, which hands each mutation the rows its own calls answered with, collected by `collectRowVersions`. Every write's topics are still published once it settles, whichever way it ends, so a write too large for the header reaches its readers through a topic refetch.

Realtime events that carry a row carry the row at its version in place of a partial patch, so a receiver applies them by the same rule as a read's rows (the [client data design](../client-data/design.md)).

## A message's path

```mermaid
sequenceDiagram
  participant C as client
  participant W as web Worker
  participant D as D1
  participant R as RoomObject
  C->>W: tRPC message.createMessage
  W->>D: session, membership and permission bits
  W->>R: createMessage, with the actor the Worker checked
  R->>R: message, search row and reactions in one transaction
  R-->>C: createMessage event to every socket viewing the room
  R->>R: mark the room active, one alarm per two-second window
```

The message, its reactions and its search row are one SQLite transaction inside the room's object, so a sent message is searchable at once and the three can never disagree. The room-list bump, which moves the room to the top of each member's list, is debounced to one fan-out per window and goes only to the members online at the time.

## Background work

Work that need not block a request is a job on a queue. Each job has its own queue and dead-letter queue, named from its value in `QueueJob`, so one job's retries and failures never touch another's. The jobs Worker's queue handler dispatches each batch to the handler for its queue. A message is acknowledged when its handler resolves; a handler that throws is retried up to the job's retry count, then its message goes to the job's dead-letter queue. The object-create notifications of the resource and message buckets feed the reconcile job, which matches each one to the ledger row its bucket and key name and keeps no list of buckets of its own.

A dead letter recovers by itself, and the jobs Worker's dead-letter consumer is the same dispatch: each message is handled alone. Its body is parsed by its job's schema, and a body that fails it, a delivery that reaches `DEAD_LETTER_CONSUMER_MAX_RETRIES`, or a body whose `attempt` has reached `MAX_DEAD_LETTER_ATTEMPTS`, is written once as its raw body to `quarantine/<queue>/<id>.json` in the private `user-assets` bucket and logged. Any other dead letter is republished to its job's queue with `attempt` raised. Every queue message carries `attempt` in its own body, through one shared envelope that defaults it to 0, so the count survives each round trip. The cap is counted per message, so a poison message never holds back the transient failures beside it. The last delivery is quarantined rather than republished, so it always lands in R2; only a quarantine write that fails on that delivery is dropped, since the dead-letter consumer has no dead-letter queue of its own. A quarantined message is read by hand, and nothing alerts on it. A quarantined body is bounded by `QUARANTINE_RETENTION_MS`: the nightly Cron purges it past that age. Its body carries no owner prefix, so an account erasure cannot find it, and this retention is also what bounds erasure for it.

```mermaid
flowchart TD
  P["producer: web Worker, object alarm, or R2 object-create notification"] --> Q["the job's queue"]
  Q --> H["consumer in the jobs Worker"]
  H -->|"throws past its retry count"| DL["the job's dead-letter queue"]
  DL --> R["dead-letter replay, one message at a time"]
  R -->|"under the attempt cap: republished with attempt raised"| Q
  R -->|"invalid body, or cap reached"| QR[("R2 quarantine, read by hand, purged past its retention")]
  H -->|"changes live state"| O["the owning object's RPC method"]
  H --> D[("D1")]
  H --> B[("R2")]
```

Delayed work is an alarm, not a queue delay. A queue holds a message for at most a day, and a scheduled message or a TodoList reminder has no upper bound, so each is a row in its owner's storage: the room's for a scheduled message, the person's for a reminder. The owner's one alarm is set to its earliest due row, runs every row that is due, and re-arms for the next. A queue consumer that changes live state calls the owner's RPC method directly; it never sends a message to an intermediary that then calls the object.

The nightly purges of deleted resources, of the overlay's tombstones and of quarantined dead letters are the timed jobs that are not queue jobs. They run on a Cron Trigger of the jobs Worker, each in its own step, so a failure in one is logged and the other still runs. The tombstone purge publishes nothing, since a tombstone is hidden from every read. It reads each listed table only through that table's partial index on `deletedAt`, so it reads the expired tombstones and never a live row. The quarantine purge lists the `quarantine/` prefix page by page, judging each body's age by its upload time, and deletes a page's expired bodies before the next page is listed.

## Search

Message search is an FTS5 table inside each room's object. A message is indexed in the same transaction that writes it, so there is no indexer schedule and no lag. A search across several rooms asks each listed room's object in parallel and merges the results by rank, so the fan-out is bounded by the rooms the caller asked for. Resource search is an FTS5 table in D1 over the searched columns, ranked by bm25.

## Calls

A call session is a RealtimeKit meeting. The web Worker creates the meeting through RealtimeKit's REST API and stores its id on the session row, adds each joining participant with a preset, and removes a participant the same way. RealtimeKit's participant webhooks return to the web Worker, which updates the call's object so every non-participant sees the same state. Media never crosses our Workers. The user-facing behaviour is in the [calls](../../esbabbler/calls/README.md) pages.

## Choosing a service for a new feature

- Relational, queryable or cascading data goes in D1 `core`.
- Message-like, time-ordered data that belongs to one room goes in that room's object.
- Live state that belongs to one call or one person goes in that object's storage.
- A file goes in an R2 bucket, public only when its content is public by design.
- A delay is an alarm on the owner's object. A queue is for work that can wait without a clock.
- A Worker is reached through its bindings, queues and cron, or through a custom domain that names it. None is served on `workers.dev` or a preview url, which every `wrangler.jsonc` switches off and `scripts/src/workspace/ci/workersDev.test.ts` holds.

The decisions behind this split, and the alternatives they beat, are recorded in the [Cloudflare program](../../../changes/archive/2026-11-15-infra-cloudflare-program/design.md).

## Key files

| File                                                                        | Role                                                                                                                                |
| :-------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------- |
| `apps/web/configuration/nitro.ts`                                           | the web Worker's Nitro build                                                                                                        |
| `apps/web/configuration/wrangler.ts`                                        | the web Worker's wrangler configuration, from its bindings                                                                          |
| `apps/web/server/db/index.ts`                                               | the Drizzle client over the `core` binding                                                                                          |
| `apps/web/server/routes/ws/`                                                | the three socket routes: user, room and call                                                                                        |
| `apps/web/server/services/realtime/forwardSocket.ts`                        | authorises an upgrade and forwards it to the owning object                                                                          |
| `apps/web/server/services/realtime/publishTopicsBestEffort.ts`              | the web Worker's best-effort publish of a write's topics to their topic objects                                                     |
| `apps/web/server/trpc/middleware/inferTopicsMiddleware.ts`                  | the tRPC middleware that merges a request's reads into its topics header, within `MAX_READ_TOPICS`, and publishes its writes        |
| `packages/db-schema/src/services/realtime/fitTopicsBudget.ts`               | collapses a merged read's row, object and blob topics to their coarser topics, largest group first, until the header's budget holds |
| `packages/db-schema/src/createMetadataSchema.ts`                            | the metadata every D1 table and object table spreads, with the `NO_ROW_VERSION` placeholder below every stored version              |
| `packages/db-schema/src/createVersionSchema.ts`                             | the `version` column every D1 table and object table spreads: its default of zero on an insert, and its raise on each update        |
| `packages/db-schema/src/services/tombstone/constants.ts`                    | `TOMBSTONE_RETENTION_MS`                                                                                                            |
| `packages/db-schema/src/generated/schema.ts`                                | `OVERLAY_TOMBSTONE_TABLES`, the registry of D1 tables whose tombstones the purge removes, read off the `createTombstoneIndex` calls |
| `apps/jobs/src/services/tombstone/purgeExpiredTombstones.ts`                | the nightly purge that removes each registry table's tombstones past the retention                                                  |
| `apps/web/app/services/trpc/rowVersionsLink.ts`                             | the client link that hands a mutation the rows its calls answered with                                                              |
| `packages/db/src/services/realtime/recordStatements.ts`                     | the recorder a request, a job unit or an object handle awaits its statements through, and the write set it captures                 |
| `packages/db/src/services/realtime/getObjectStub.ts`                        | the one way a caller reaches a Durable Object, through its `invoke`                                                                 |
| `apps/realtime/src/worker.ts`                                               | the realtime Worker: exports the four objects, nothing else                                                                         |
| `apps/jobs/src/worker.ts`                                                   | the jobs Worker: queue handler and Cron Trigger                                                                                     |
| `apps/realtime/src/durableObjects/RealtimeObject.ts`                        | the socket behaviour the three objects share, and the `invoke` entry that answers each RPC call's read set and publishes its writes |
| `apps/realtime/src/durableObjects/RoomObject.ts`                            | a room's messages, search, scheduled messages and online members                                                                    |
| `apps/realtime/src/durableObjects/RoomObject.bench.ts`                      | the latency of a member's removal from a room, the figure the realtime order is judged on                                           |
| `apps/realtime/src/durableObjects/CallObject.ts`                            | a call's participants, knockers and admissions                                                                                      |
| `apps/realtime/src/durableObjects/UserObject.ts`                            | a person's sockets, indexes, reminders and online status                                                                            |
| `apps/realtime/src/services/topic/checkTopicWatchSigned.ts`                 | Verifies a watch for its person: the signature over its topics, the person and the read's time, within the bound                    |
| `packages/db-schema/src/services/realtime/getTopicWatchPayload.ts`          | The text a watch's signature is made over, shared by both Workers                                                                   |
| `apps/web/server/services/realtime/createTopicWatchSignature.ts`            | Signs a signed-in query's read for the person who made it, empty for a signed-out read                                              |
| `apps/realtime/src/durableObjects/TopicObject.ts`                           | a topic's watchers and the columns each reads, its last publish, and the invalidations                                              |
| `apps/jobs/src/handlers/`                                                   | the handler each queue job runs                                                                                                     |
| `apps/realtime/wrangler.jsonc`                                              | the realtime Worker's bindings and object classes                                                                                   |
| `apps/jobs/wrangler.jsonc`                                                  | the jobs Worker's bindings, queues and Cron Trigger                                                                                 |
| `packages/db-schema/src/models/queue/QueueJob.ts`                           | the job names, one queue each                                                                                                       |
| `packages/db-schema/src/models/storage/StorageBucket.ts`                    | the bucket names, one R2 bucket each                                                                                                |
| `packages/db-schema/src/models/realtime/`                                   | the `RoomEvent`, `CallEvent` and `UserEvent` unions                                                                                 |
| `packages/db-schema/src/services/cloudflare/CloudflareCoreDatabaseIdMap.ts` | each environment's D1 database id                                                                                                   |
| `packages/db-mock/src/services/createMockDb.ts`                             | Miniflare's D1 for tests                                                                                                            |
| `packages/db-mock/src/services/mockTopicNamespace.ts`                       | the Topic objects' fake binding for tests, recording each publish in `MockPublishedTopics` with the columns it named                |
| `packages/db-mock/src/services/bindMockTopicNamespace.ts`                   | writes that fake into the `env` stand-in, which the web and jobs setup files call                                                   |
| `apps/infra/src/cloudflare/`                                                | the Cloudflare resources the Pulumi program declares                                                                                |
| `.github/workflows/CI.yaml`                                                 | the checks                                                                                                                          |
| `.github/workflows/Deploy.yaml`                                             | the deploy that runs on `main` and `ai/queue`                                                                                       |

## Sources

- [Wrangler's build conditions](https://github.com/cloudflare/workers-sdk/blob/main/packages/wrangler/src/deployment-bundle/bundle.ts): wrangler resolves a Worker's packages by `workerd`, `worker` and `browser` unless told otherwise, the list the web Worker's build takes.
- [Wrangler conditional exports](https://developers.cloudflare.com/workers/wrangler/bundling/): wrangler respects a package's conditional `exports` and loads its `workerd` key.
- [WebSocket hibernation](https://developers.cloudflare.com/durable-objects/best-practices/websockets/): `acceptWebSocket` with tags, `getWebSockets`, no duration while hibernated.
- [Durable Objects alarms](https://developers.cloudflare.com/durable-objects/api/alarms/): one alarm per object, at-least-once with retries, which is why the alarm runs every due row.
- [D1 limits](https://developers.cloudflare.com/d1/platform/limits/) and [D1 SQL statements](https://developers.cloudflare.com/d1/sql-api/sql-statements/): the database limits, and FTS5 support.
- [Queues limits](https://developers.cloudflare.com/queues/platform/limits/): message size, the delay of at most a day, and dead-letter queues per consumer.
- [R2 event notifications](https://developers.cloudflare.com/r2/buckets/event-notifications/): object-create events delivered to a queue.
- [RealtimeKit webhooks](https://developers.cloudflare.com/realtime/realtimekit/webhooks/): the participant join and leave events the call's state follows.
