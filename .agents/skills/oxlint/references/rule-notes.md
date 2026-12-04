# Per-rule Notes

Read when one of these rules reports and the fix is not what its message says — an autofix that breaks a signature, a false positive on an overload, a disable that is earned, a rewrite that keeps positional indices. The directive syntax is in `SKILL.md`; this page is the rule-by-rule detail.

## The `require-await` autofix can break a Promise-returning function

`require-await` strips `async` from a function whose body never awaits — and the lint hook applies it to any file you edit, so it lands on code you did not think you were touching. `async` is not only about awaiting: it also wraps a plain return value in a promise. A function annotated `: Promise<T>` that returns a bare `T` on one early-exit path (a no-op outcome returned before any async work) stops compiling the moment the keyword goes, and the error surfaces on the _return_ line, far from the edit that caused it.

Fix it by making that path's value a promise (`return Promise.resolve({ status: … })`) rather than re-adding `async` — the keyword goes straight back out on the next edit of the file. **Typecheck after any lint-hook autofix that touched a signature**; the hook reports success either way.

That fix restores the return type but not the rejection path: without `async`, a throw in the synchronous part of the body escapes at the call site instead of rejecting the returned promise, so a caller that only attaches `.catch()` never sees it. When the function is written to throw for its callers to handle as a rejection, keep `async` and disable `require-await` on it with that reason.

## `annotations/no-inferrable-types` stands in for the stock rule, which fights `--isolatedDeclarations`

A package built with `isolatedDeclarations` must annotate an exported declaration whose initializer the declaration
emitter cannot type from the declaration alone, so the stock `typescript/no-inferrable-types` reported annotations the
typecheck required, and each carried a directive. The stock rule is off and the local `annotations` plugin
(`scripts/src/oxlint/annotations.ts`) runs a rule of the same name that reads the same table of initializers and leaves
exactly the annotations the compiler asks for: a regular expression, a call, `new`, `!x`, `Infinity` or `NaN`, and
`void 0` on an exported `const`, `let`, parameter of an exported function or class property; and an interpolated
template on an exported `const`, where it stays a literal type. A template on a `let`, a parameter or a mutable
property widens to `string`, and a plain literal or a signed one is typed directly, so those annotations are
redundant and reported, as is every annotation on a declaration that is not exported.

The set is the checker's own: a fixture of each initializer, compiled under the setting, lists which ones fail with
`TS9010`, `TS9011` or `TS9012`. A literal type such as `"a"` is reported only on a `const`, where removing it changes
nothing; on a `let` or a parameter default it keeps the value narrower than the `string` it would infer, which the
stock rule reports and its fix would widen. The one case syntax cannot see is a property of a class that is not
exported but whose type escapes through an export; the rule exempts every class property that is not private for that
reason.

## The `unicorn/prefer-spread` autofix turns a typed array's copy into a number array

`prefer-spread` reports a bare `.slice()` and `--fix` writes `[...value]`. For an array that is the same copy; for a `Uint8Array` it is a `number[]`, and the bytes a `Blob` or a parser was meant to receive are gone. Copy a typed array through its constructor (`new Uint8Array(data)`), which the rule leaves alone and which also narrows a shared buffer to an `ArrayBuffer` a `Blob` takes.

## The `vitest/prefer-mock-promise-shorthand` autofix loses the mock's `this`

A mock that resolves to the instance it ran on, `mockImplementation(function (this: Chart) { return Promise.resolve(this); })`, is reported, and `--fix` writes `mockResolvedValue(this)`, whose `this` is the test's rather than the instance's. The rule reads only an inline function, so name the implementation at module scope and pass it (`resolveToChart` in `apps/web/app/components/Styled/ApexChart.test.ts`). A test asserting which instance a call ran on reads it from `mock.contexts`.

`unicorn/prefer-spread` is off under `apps/web/server/trpc/`: a procedure builder merges a plugin with `.concat`, which the rule reads as an array's and has no option to tell apart. The tree holds no array `.concat`, and the scope gives up the rule's other reports there.

## `unicorn/prefer-number-coercion` and a computed style

A computed style is a string with its unit (`"8px"`), and `Number()` reads it as `NaN`, so the `Number.parseFloat` that reads one keeps a `runtime:` directive naming the unit. The rule is right that `parseFloat` ignores trailing text; here that is the point.

## `typescript/no-useless-default-assignment` (oxlint)

The rule proves a default can never fire from the signature it is written on — and for an overloaded function that
is the **implementation** signature, never the overloads a caller actually sees. So a parameter one overload
declares optional, defaulted in an implementation whose own annotation makes it required, reports as a useless
default. Deleting it is a runtime defect the types no longer describe: the single-argument call indexes by
`undefined`. Take the file-level `/* oxlint-disable typescript/no-useless-default-assignment -- reason */`.

## `typescript/method-signature-style` (oxlint)

Interface method signatures must be property signatures (`bar: (x: string) => void`, not `bar(x: string): void`). Three exceptions take a file-level `/* oxlint-disable typescript/method-signature-style -- reason */`:

1. **Built-in interface augmentations needing generic-per-call-site overloads** (`declare global { interface ObjectConstructor { … } }`) — method signatures let each call site pass different type arguments; property signatures don't.
2. **Third-party declaration files with real overloads** (DefinitelyTyped-style `.d.ts`) — overloaded method signatures can't be cleanly converted.
3. **Interfaces whose parameters must stay bivariant** — a property function type is checked contravariantly under `strictFunctionTypes`, so an interface over a narrower type (`DataSourceConfiguration<Subtype>` in a map of `DataSourceConfiguration<SheetSettings>`, a `PageBuilderKind` over a narrower node) would stop assigning to the shared form. Method signatures keep it assignable.

**Overloads in your own code** are banned, and so are a call signature inside an object type (`bar: { (x: string): void; (x: number): string }`) and a class method's overload signatures: write one function per call shape with its own exact type (`.agents/skills/typescript/references/function-signatures.md`). The `no-restricted-syntax` ban (`scripts/src/services/oxlint/selectorBan/syntaxes/restrictedOverloadSyntaxes.ts`) exempts a `.d.ts` file, a `declare module` block and a `declare function`. Two shapes carry one directive each with its reason: `takeOne`'s `TakeOne` and `UseSubscriptionOptions` in `packages/trpc-nuxt-module`, which reads an overloaded third-party type.

## `no-restricted-properties` bans (oxlint, `oxlint/restrictedProperties.ts`)

A ban on one property name is an entry here rather than a selector, since the native rule also catches a bare read, a destructuring and a computed access, which a `CallExpression` selector never sees. The Durable Object name bans, Nuxt's `process` flags, `z.uuid`, `.nonempty`, `.nullable` and `.isOk`/`.isErr` live here with their messages.

**`expect.any(...)`** is banned in tests — it asserts only the type, not the value. The reasoning covers every `expect.<asymmetric>` matcher, but only `expect.any` and `expect.objectContaining` are in `no-restricted-properties`: `stringContaining`, `arrayContaining` and `anything` still have sites, and switching a rule on over them buys disables rather than coverage (the `sweeps` skill, "Shrinking beats re-running"). Capture the real argument from the mock's `mock.calls` and assert it exactly (`const [upperDirectory] = takeOne(vi.mocked(fn).mock.calls);`). When the captured arg is a known shared reference, assert it directly (`toHaveBeenCalledExactlyOnceWith("error", noop)`); when only its type is knowable, use `toBeTypeOf`. `takeOne` and `noop` come from `@esposter/shared`.

**`JSON.parse`** is banned because `jsonDateParse` from `@esposter/shared` is the default parse: plain `JSON.parse` leaves every Date as an ISO string. A type argument on the parse replaces the `as` cast, and belongs on the plain-parse helper of the last bullet rather than on `jsonDateParse` — `parseMachineJson<{ "exit-code"?: number }>(line)`. It is still only a compile-time claim: anything crossing a trust boundary is typed by the schema that validates it (the `zod` skill's `references/boundary-payloads.md`). See `openspec/specs/architecture/serialization/README.md`.

- Disable it as `oxlint-disable-next-line no-restricted-properties -- <reason>` on the line for one site, or as one file-level directive once a file has several (`comments/no-repeated-disable-next-line`), only where blanket revival would change wanted runtime behaviour: the parse feeds a Zod schema that validates and coerces the result itself while a free-text field could hold an ISO-shaped string (resource content blobs, drafts), payloads replayed verbatim (dead-letter events), and `jsonDateParse`'s own implementation.
- **Tests do not get a disable** — a test parses with `jsonDateParse` like everything else, unless the model it asserts against types the field as a string.
- **"The data has no dates" is not a reason** — the reviver is then a no-op, so `jsonDateParse` is the shorter correct call and stays correct if a date ever appears. That holds for machine-generated JSON whose string fields are a fixed vocabulary a program writes (versions, rule ids, status keys).
- **It stops holding the moment a string field is free-form text a person names** — a repo-relative path, a symlink target, a script body. The reviver reads shape, not schema, so a file legitimately named as an ISO datetime arrives as a `Date` the reading schema's `z.string()` then rejects, failing a whole read over one filename. Those documents parse plainly, through **one named helper per package** that owns the single disable — same rule as the content blobs under "`no-restricted-properties` bans" on this page: the schema owns coercion, so the parse must not guess.

## `fetch` in `scripts/` (oxlint `no-restricted-globals`, `oxlint.config.ts`)

A script's request goes through `fetchOk` (`scripts/src/services/shared/fetchOk.ts`), which refuses a non-2xx answer and a body past its ceiling and returns the bytes, or through `fetchResponse` (`scripts/src/services/shared/fetchResponse.ts`) for a caller that reads a status as an answer; both bound it with a timeout, longer when a large download passes one. `fetchJson` reads its body as JSON, and `fetchResponse`'s own call is the one disable. The ban is scoped to `scripts/src/**/*.ts` because that is the tree `fetchResponse` is reachable from, not because the rest of the repo is clean: the app reads JSON through `$fetch`, and the persona plugin, whose install carries no `@esposter/shared`, reads the wiki through its own `readWikiJson`. The scoped entry restates the top-level bans (`references/lint-configuration.md`), and the `**/*.test.ts` entry after it replaces it for suites, which may call or stub `fetch`.

## `prefer-named-capture-group` (oxlint)

Every capturing group `(...)` must be named `(?<name>...)` — including plain groups inside lookaheads (`(?=...)`, `(?!...)`). `(?:...)` is already non-capturing and needs no name.

**Named groups retain positional indices**, so all existing usages keep working and only `match.groups.name` is new: replacement strings (`"$1"`), callback positional args, `exec(str)?.[1]`, and back-references (`\1`, also `\k<name>`).

## `post-message/require-window-target-origin` replaces `unicorn/require-post-message-target-origin`

The stock rule asks every `postMessage` call for a target origin, and a worker's call and a message port's call take none, so the stock rule is off and the local `post-message` plugin (`scripts/src/oxlint/postMessage.ts`) runs in its place. It reports only a call whose receiver the DOM names as a window (`window`, `parent`, `top`, `opener`, a `contentWindow` property) and that passes no second argument, so a worker's `postMessage`, a port's, and `self` in a worker are never reported. The receiver test is syntactic, and its names are the DOM's own, so the rule keeps no list of the repository's names.

A `no-restricted-syntax` selector spells the same receiver and argument-count test. It misses one shape, a spread inside an argument (`window.postMessage(Math.max(...values))`), because a selector can exempt a spread only with a descendant `:has`, which also matches the nested spread. The plugin reads the argument list itself, and the `windowNestedSpreadArgument` fixture holds that case.

## `sequential-loops/no-await-in-loop` replaces the stock `no-await-in-loop`

The stock rule reports every await in a loop, so a loop that stays sequential because its own text shows a dependency carried a directive restating it. The stock rule is off and the local `sequential-loops` plugin (`scripts/src/oxlint/sequentialLoops.ts`) runs a rule of the same name that reads three forms from the loop's text: a binding the await sets that the next iteration reads in the loop's test, update or the awaited call's arguments (a cursor); an `if` that leaves the loop when it tests the await's result or a value derived from it (the first answer); and a `try` whose block leaves the loop on success (a retry). An accumulator that nothing in the loop reads is not a dependency, and a `for await` is not a loop of its own, as in the stock rule.

The forms are syntactic and read nothing by name, so a dependency that reaches the next iteration through a mutated collection, a helper the rule cannot see into, or a device that runs one job at a time is reported and takes a `sequential-loops/no-await-in-loop` directive naming its shape (`runtime-efficiency`'s `sequential-loops.md`). The gate (`custom-js-plugins.md`) passes: it keeps no list of names or paths, needs no types or second file, and no stock rule or selector reads the dependency. Its false negatives are the cost to watch, so the loops it newly accepts are read in full before a directive is deleted.

## `func-style` is off in hooks modules

A hooks module is bundled so that an imported helper taking the engine's `$` enters only as a function declaration, so `func-style`'s preference for an arrow is off in the trees `HOOKS_MODULE_FILES` lists (`oxlint/hooksModules.ts`). The same constant scopes `typescript/strict-void-return` off there, so the two overrides cannot drift apart. `func-style` stays on everywhere else: a function declaration outside those trees is reported, and the `lintToolchain` suite checks both sides.

## `typescript/no-unsafe-class-instance-assignment` is off for the graphics trees

The rule reads an assignment of a three.js node instance as a class of our own being assigned without its constructor. three's node classes are declared on a base whose instance is an intersection, which the rule does not read as a subclass, so every site that assigns one reports. The defect is typescript-eslint#13214, closed upstream as not planned, and it still reproduces on the current type-aware backend: with the directives removed, the rule reports the sites that carried them.

The sites are held by one scoped entry in `oxlint.config.ts`, which turns the rule off for `packages/genshin-engine/**`, `packages/genshin-world/**` and the fluid simulator composable, and cites the upstream issue in a plain comment: upstream closed it as not planned, so the workaround is permanent. The rule stays on everywhere else, so a class of our own assigned in those trees is not checked there. The Workers RPC site in `apps/web/server/trpc/routers/message/index.ts` is a different cause, a class instance the RPC serializer refuses, and keeps its own directive.
