# @esposter/db-mock

[![Apache-2.0 licensed][badge-license]][url-license]

It provides in-memory D1, R2 and Queues for tests, for the server environment only. It starts a [Miniflare](https://github.com/cloudflare/workers-sdk/tree/main/packages/miniflare) instance with the Esposter databases, applies their migrations and returns the Drizzle handle and the bindings, so no running Cloudflare account is needed.

Design notes live in [the specs](https://github.com/Esposter/Esposter/tree/main/openspec/specs).

## Table of Contents

- 🧩 [Key Exports](#key-exports)
- 📝 [Usage](#usage)
- ⚖️ [License](#license)

---

## <a name="key-exports">🧩 Key Exports</a>

| Export                   | Kind     | Purpose                                                                                                                              |
| ------------------------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `createMockDb`           | function | Returns the file's `MockDatabase`, opened on its own copy of the database the migrations build. Calls in one file share the instance |
| `mockTopicNamespace`     | const    | The Topic objects' binding as a fake: each publish it receives is recorded in `MockPublishedTopics` with the columns it named        |
| `MockPublishedTopics`    | const    | Every topic a write published, in publish order, with the columns each publish named                                                 |
| `getMockPublishedTopics` | function | The names of the topics published so far                                                                                             |
| `bindMockTopicNamespace` | function | Binds `mockTopicNamespace` into the `env` stand-in, which the web and jobs setup files call                                          |

The in-memory Cache Storage is the `@esposter/db-mock/cache` entry, not the main one, since the main entry's `createMockDb` loads Miniflare into any suite that imports it:

| Export            | Kind     | Purpose                                                                                                                                                                 |
| ----------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `createMockCache` | function | An in-memory Cache Storage (`delete`, `keys`, `match`, `put`) for the suites that read a hosted product's files through a cache, shared by every package that tests one |

The `cloudflare:workers` stand-in is the `@esposter/db-mock/cloudflare-workers` entry, not the main one. The test runners alias that module to it, and the entry imports nothing:

| Export | Kind  | Purpose                                                                                                                                          |
| ------ | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `env`  | const | The `cloudflare:workers` stand-in. `createMockDb` copies the instance's bindings into it, so code reached through a test reads the same bindings |

The Workers test doubles are the `@esposter/db-mock/workers` entry, not the main one. Their types are the Workers globals, which only the packages that load the Workers types have, so the main entry stays free of them:

| Export                           | Kind     | Purpose                                                                                                                                              |
| -------------------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `openMockBuckets`                | function | Opens the R2 buckets a suite touches in one Miniflare instance. `clearMockBuckets` empties them between tests and `disposeMockBuckets` disposes them |
| `getBucket`                      | function | The R2 bucket a suite opened for a storage bucket, as the Worker binding would read it. Throws when the suite never opened it                        |
| `getJobQueue`                    | function | A job queue double that records each message sent to it in `QueueJobMessagesMap`, which the main entry exports                                       |
| `getRoomObject`, `getUserObject` | function | A room or person object stub that records each RPC in `roomObjectCalls` or `userObjectCalls` and answers from the scripted replies                   |
| `createUser`                     | function | A user row for a suite that seeds one                                                                                                                |
| `readWranglerConfiguration`      | function | A Worker's `wrangler.jsonc` as an object, read through the trailing commas the formatter keeps                                                       |
| `setupWranglerSuite`             | function | Registers the account and core-database expectations every Worker's `wrangler.jsonc` shares, and returns the environment a suite reads               |

`MockDatabase` has `db` (the core database as a Drizzle handle), `coreDatabase` (its D1 binding), `getBucket(bucket)`, `getQueue(job)`, `reset()` and `dispose()`.

## <a name="usage">📝 Usage</a>

`@esposter/db-mock` is a `devDependency`. Import it only in test files and in scripts, such as the dev seed. The Vitest configuration of an app that reads `cloudflare:workers` aliases that module to this package:

```ts
import { createMockDb } from "@esposter/db-mock";

let mockDatabase: MockDatabase;

beforeAll(async () => {
  mockDatabase = await createMockDb();
});

afterAll(async () => {
  await mockDatabase.dispose();
});

beforeEach(async () => {
  await mockDatabase.reset();
});
```

`reset` empties every table of the core database, the full-text tables included, and every bucket. Queues cannot be emptied, since a queue producer has no consumer in the mock.

## <a name="license">⚖️ License</a>

This project is licensed under the [Apache-2.0 license](https://github.com/Esposter/Esposter/blob/main/LICENSE).

[badge-license]: https://img.shields.io/github/license/Esposter/Esposter.svg?color=blue
[url-license]: https://github.com/Esposter/Esposter/blob/main/LICENSE
