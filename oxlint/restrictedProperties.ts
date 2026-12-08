import type { RestrictedProperty } from "#oxlint/models/RestrictedProperty";

import { LOCAL_STORAGE_MESSAGE, NEVERTHROW_MESSAGE, POLLING_MESSAGE } from "#oxlint/messages";

const DURABLE_OBJECT_NAME_MESSAGE =
  "Name a Durable Object through `getObjectStub` (`@esposter/db`), so its invoke records each call's reads and publishes its writes. See openspec/changes/archive/2026-11-20-architecture-inferred-live-topics/design.md (Object invocations).";
const PROCESS_FLAG_MESSAGE =
  "Don't read Nuxt's flags off `process`. Use `checkIsServer()` from `@esposter/shared` for the side, and `IS_PRODUCTION`/`IS_DEVELOPMENT` from `#shared/util/environment/constants` for the build.";
const RESULT_BRANCH_MESSAGE =
  "`.isOk()`/`.isErr()` are banned — branch with `.match(onOk, onErr)`, throw inside the err handler to rethrow, or fall back with `.unwrapOr(value)`. See the error-handling skill.";
// A property read, call or destructuring of a name is one ban whichever shape it takes, so an entry names the
// Property alone where no object is needed: `crypto.randomUUID()`, `globalThis.crypto.randomUUID()` and
// `window.crypto` all match
export const RESTRICTED_PROPERTIES: RestrictedProperty[] = [
  {
    message:
      "Mint an id with `v7` from `uuid`, never `randomUUID`: a version 4 is refused by the id validators. See openspec/specs/architecture/id-validation/design.md.",
    property: "randomUUID",
  },
  {
    message: "Avoid `expect.any` — capture the real value from the mock call and assert it exactly (or toBeTypeOf).",
    object: "expect",
    property: "any",
  },
  {
    message:
      "`toStrictEqual(expect.objectContaining(…))` is `toMatchObject` under a longer name — assert the whole value, or each field the test is about.",
    object: "expect",
    property: "objectContaining",
  },
  { message: POLLING_MESSAGE, object: "expect", property: "poll" },
  {
    message:
      "Use `jsonDateParse` from `@esposter/shared` — plain `JSON.parse` leaves every Date as an ISO string. Disable this rule with a reason where blanket revival is wrong (see openspec/specs/architecture/serialization/README.md).",
    object: "JSON",
    property: "parse",
  },
  {
    message:
      "A command line is a citty command, which reads the arguments itself — declare them in its `args`. See the cli skill.",
    object: "process",
    property: "argv",
  },
  { message: POLLING_MESSAGE, object: "vi", property: "waitFor" },
  { message: POLLING_MESSAGE, object: "vi", property: "waitUntil" },
  // The bare API answers "which environment is this" at every call site and answers it differently each time, which
  // Is how a debounced draft save throws `window is not defined` in a Node-environment test. VueUse's ref reads the
  // Default off-browser instead. Tests are unaffected: they address the global bare, which this entry does not name
  { message: LOCAL_STORAGE_MESSAGE, object: "window", property: "localStorage" },
  // A Durable Object is named by its namespace only inside `getObjectStub`, so every stub a Worker holds runs its RPC
  // Methods through the object's invoke, which records the reads of each call and publishes its writes. A stub named
  // Any other way records nothing and publishes nothing. A topic's Topic object is the one exception, named behind a
  // Disable by `publishTopics` and by a socket's subscriptions in UserObject, since it takes publishes and
  // Subscriptions, not invocations
  ...["getByName", "idFromName", "idFromString", "newUniqueId"].map((property) => ({
    message: DURABLE_OBJECT_NAME_MESSAGE,
    property,
  })),
  // Nuxt's build flags on `process` are the old spelling of the ones on `import.meta`, and both are read through the
  // Repository's own names: the side through `checkIsServer`, the build through the environment constants
  ...["browser", "client", "dev", "prerender", "server", "static", "test"].map((property) => ({
    message: PROCESS_FLAG_MESSAGE,
    object: "process",
    property,
  })),
  // `z.uuid()` accepts versions 1 to 8 and the nil UUID while every id the repo holds is a v7, so a field written with
  // It would validate more than the data is, and nothing else would fail. The drizzle-zod mapping of an id column is a
  // Plain string, which no ban sees, and `id-validation`'s design names it
  { message: "Validate an id with `z.uuidv7()`, never `z.uuid()`. See the zod skill.", object: "z", property: "uuid" },
  { message: "Use `z.enum(SomeEnum)`, never `z.nativeEnum`. See the zod skill.", object: "z", property: "nativeEnum" },
  // `getResult`/`getResultAsync` are the one wrapping, so every Result carries the same `toAppError` mapping; a direct
  // Constructor is a second mapping of its own. The bare import is banned beside it in `importRestrictions.ts`
  ...["Result", "ResultAsync"].flatMap((object) =>
    ["fromAsyncThrowable", "fromPromise", "fromThrowable"].map((property) => ({
      message: NEVERTHROW_MESSAGE,
      object,
      property,
    })),
  ),
  // `.nonempty()` parses like `.min(1)`, which every other non-empty string and array in the tree is written with
  {
    message: "A non-empty string or array is `.min(1)`, never `.nonempty()`. See the zod skill.",
    property: "nonempty",
  },
  // An absent value is `?:` and `.optional()`; null is a shape a boundary hands us — Drizzle's nullable column, an
  // SDK's payload — and never one a schema this repo authors picks. A schema refining a boundary's own nullable value
  // Disables this, naming the boundary
  {
    message:
      "Model an absent value with `.optional()`, never `.nullable()` — null belongs to an external boundary. See the absent-values skill.",
    property: "nullable",
  },
  // Branching on a `Result` by asking which it is leaves one arm to be forgotten and the value unwrapped by hand;
  // `.match` takes both arms at once and hands each its own value
  ...["isErr", "isOk"].map((property) => ({ message: RESULT_BRANCH_MESSAGE, property })),
];
// The object stub is the one place a Durable Object is named, so its scope lifts the entries that ask for it
export const OBJECT_STUB_RESTRICTED_PROPERTIES: RestrictedProperty[] = RESTRICTED_PROPERTIES.filter(
  ({ message }) => message !== DURABLE_OBJECT_NAME_MESSAGE,
);
