import type { SelectorBanList } from "#src/models/oxlint/selectorBan/SelectorBanList";

import { SCRIPT_FILES } from "#src/services/oxlint/selectorBan/constants";

// The read-time totals the server answers and no derived declaration holds, so the client never predicts them. The
// Derived counts (`commentCount`, `likeCount`) are readonly on the view row, which the types refuse to write. A role's
// Count sits one level down, as `countsByTopRole[i].count`, and is named by the list it is an item of
const SERVER_COUNT_FIELDS = ["memberCount"];
const SERVER_COUNT_ROLE_LIST = "countsByTopRole";
const SERVER_COUNT_ROLE_FIELD = "count";

const COUNT_FIELD_PATTERN = `/^(${SERVER_COUNT_FIELDS.join("|")})$/`;
// Entries shared between script (`selector-ban/no-restricted-syntax`, through the script bans) and template expressions
// (vize's `vue/no-restricted-syntax`) — the two hosts scan disjoint parts of an SFC, so a ban that applies to both
// Contexts is read by both. A selector that cannot match one host's tree costs nothing there.
export const RESTRICTED_SYNTAXES: SelectorBanList = {
  bans: [
    {
      // `RegExp.escape` is the platform API for embedding a string in a pattern, including edge cases a local character
      // Replacement misses. A named local clone is recognizable without tracking where it lives.
      message: "Use `RegExp.escape(value)` instead of declaring a local `escapeRegExp` helper.",
      selector: "VariableDeclarator[id.name='escapeRegExp'][init.type=/^(Arrow)?FunctionExpression$/]",
    },
    {
      // `router.replace({ query })` is a query-string update, not navigation, so only `push` is banned.
      message:
        "Use `navigateTo(target, { replace: true })` instead of `router.push` for navigation. (`router.replace({ query })` for query-only updates is fine.)",
      selector: String.raw`CallExpression[callee.property.name='push']:matches([callee.object.name=/^\$?router$/], [callee.object.callee.name='useRouter'], [callee.object.property.name='$router'])`,
    },
    {
      // The last of the mutating four, and banned the same way as `sort`/`reverse` are by oxlint: an in-place
      // Splice is a `toSpliced(...)` and an assignment back, which is the version a reader can follow — the old
      // Array is never half-updated, and a caller holding it does not watch it change underneath them. Draining
      // One (`splice(0)`) is the same rule: take the array, put a fresh one in its place.
      message: "Use `toSpliced(...)` and assign the result — `splice` mutates the array every other holder can see.",
      selector: "CallExpression[callee.property.name='splice']",
    },
    {
      // The `.then`/`.catch`/`.finally` ban is the other half of the try/catch one in the script bans: both shapes
      // Route a failure past the Result the caller is supposed to read. The promise-queue exception the
      // Error-handling skill names, and the two primitives that wrap a synchronously-throwing callback, disable
      // This rule on the line with their reason — there is nowhere else the shape is correct.
      message:
        "Use `getResult`/`getResultAsync` + `.match` instead of `.then`/`.catch`/`.finally` (`withFinalizer`/`withFinalizerAsync` for cleanup) — see the error-handling skill.",
      selector: "CallExpression[callee.property.name=/^(catch|finally|then)$/]",
    },
    {
      // A server-derived count is re-read, never moved by the client: a step (`count++`) or a compound assignment
      // (`count += n`). Reading a count arithmetically, such as a roleless group derived from the total, is
      // Not matched. A delta computed into a variable first (`const next = count + 1; count = next`) is not matched by
      // Any selector. A role's `count` is matched only as an item of `countsByTopRole`, since a bare `count` is a
      // Counter elsewhere
      message:
        "A server-owned count is re-read, never adjusted by a delta — read it back with its batched refresh (see openspec/specs/architecture/client-data/design.md).",
      selector: `UpdateExpression[argument.property.name=${COUNT_FIELD_PATTERN}], AssignmentExpression[operator=/^[+-]=$/][left.property.name=${COUNT_FIELD_PATTERN}], UpdateExpression[argument.property.name='${SERVER_COUNT_ROLE_FIELD}'][argument.object.object.property.name='${SERVER_COUNT_ROLE_LIST}'], AssignmentExpression[operator=/^[+-]=$/][left.property.name='${SERVER_COUNT_ROLE_FIELD}'][left.object.object.property.name='${SERVER_COUNT_ROLE_LIST}']`,
    },
    {
      // The reassignment form of the same delta: a count set to a sum or difference is moved by the client, even when
      // The sum reads the count it replaces (`count = count + 1`). A count set from a read is an identifier or a call,
      // Which is not matched
      message:
        "A server-owned count is set from the server's read, not from a sum or difference — read it back with its batched refresh (see openspec/specs/architecture/client-data/design.md).",
      selector: `AssignmentExpression[operator='='][left.property.name=${COUNT_FIELD_PATTERN}][right.type='BinaryExpression'][right.operator=/^[+-]$/], AssignmentExpression[operator='='][left.property.name='${SERVER_COUNT_ROLE_FIELD}'][left.object.object.property.name='${SERVER_COUNT_ROLE_LIST}'][right.type='BinaryExpression'][right.operator=/^[+-]$/]`,
    },
    {
      // A template literal already runs `ToString` on every substitution, so a `.toString()` inside one spells the
      // Coercion the syntax performs. A radix call (`toString(16)`) is a different value and is not matched, and
      // `String(x)` is left alone on purpose: it is how a type the type-aware `restrict-template-expressions`
      // Rejects (`unknown`, `symbol`) is coerced, and only that rule can tell the two apart.
      message: "Interpolation coerces — drop the `.toString()` inside the template literal.",
      selector: "TemplateLiteral > CallExpression[callee.property.name='toString'][arguments.length=0]",
    },
    {
      // A spread that exists only to reach `.map` builds a whole intermediate array to throw away; `Array.from`
      // Takes the map function and allocates once. The two are not always the same call, which is why the rewrite
      // Is read rather than applied: the spread drains the iterable before any callback runs where `Array.from`
      // Interleaves them, so an iterator its own callback advances yields a different array — and `.map` passes
      // `(value, index, array)` where `Array.from` passes `(value, index)`, so a callback reading a third
      // Parameter changes meaning. Either case keeps its evaluation order as `Array.from(iterable).map(fn)`, which
      // This selector does not match. A multi-element literal is not matched either: `[...a, ...b]` is a
      // Concatenation, and there is no iterable for `Array.from` to take.
      message:
        "Use `Array.from(iterable, fn)` rather than spreading into an array to `.map` it — or `Array.from(iterable).map(fn)` where the callback needs its third argument or the iterator carries state.",
      selector:
        "CallExpression[callee.type='MemberExpression'][callee.computed=false][callee.property.name='map'][callee.object.type='ArrayExpression'][callee.object.elements.length=1][callee.object.elements.0.type='SpreadElement']",
    },
    {
      // The pair a hand-rolled plural is always written as. `pluralize` selects through `Intl.PluralRules`, so the
      // Ternary is not even equivalent to it — the rules object is the seam a non-English locale changes, and an
      // Inline suffix is written once per surface and drifts, which is how the same count reads "1 result" on one
      // Screen and "1 results" on the next. The selector is the literal pair rather than anything about the
      // Template around it, so a suffix built in a variable is caught the same way it is inside a string. That
      // Breadth is the trade: a non-plural `s`, as in `http${isSecure ? "s" : ""}`, matches too and disables this
      // On the line with that reason. Narrowing to a plural context is not on offer — the ternary is as often
      // Assigned to a variable as written next to the count, and neither position is in the node.
      message:
        "Use `pluralize(word, count)` from `#shared/util/text/pluralize` rather than a hand-rolled plural suffix — see the string-utils skill.",
      selector:
        "ConditionalExpression:matches([consequent.value=''][alternate.value='s'], [consequent.value='s'][alternate.value=''])",
    },
    {
      // Banned outright (no Vue modifier exists for it, and it couples behavior to listener registration order).
      message:
        "stopImmediatePropagation is banned — it couples behavior to listener registration order. Restructure the handlers (or use @event.stop) instead.",
      selector: "CallExpression[callee.property.name='stopImmediatePropagation']",
    },
    {
      // The bare API is the one that has to answer "which environment is this" at every call site, and answers it
      // Differently each time — which is how a debounced draft save throws `window is not defined` in a
      // Node-environment test. VueUse's ref reads the default off-browser instead. One-shot I/O that genuinely
      // Cannot be a ref belongs in a client-only phase and disables this rule there with that reason. Tests are
      // Unaffected: they address the global bare, which this selector does not match.
      message:
        "Use `useLocalStorage(LocalStorageKey.X, default)` rather than `window.localStorage` — see openspec/specs/architecture/browser-execution/design.md.",
      selector: "MemberExpression[object.name='window'][property.name='localStorage']",
    },
    {
      // A browser global read at the top level of a module is read while the module is being evaluated, which on
      // The server is before any phase has had the chance to decide anything — so this is the one position where
      // The environment question cannot have been answered already. Inside a function it can have been, which is
      // Why the selector stops there: `onMounted`, an event handler and a `.client.ts` plugin's default export are
      // All correct, and telling them apart is a reading pass rather than a pattern. A genuine top-level fork
      // Disables this on the line with its reason, the same way the ban above is excepted.
      message:
        "A browser global at module scope is evaluated during SSR — move it into a phase (`onMounted`, `.client.ts`) or a ref — see openspec/specs/architecture/browser-execution/design.md.",
      // `localStorage` is excluded rather than left to match both: the ban above names the replacement for it, and
      // A module-scope `window.localStorage` matching both selectors reports the same node twice
      selector: "MemberExpression[object.name='window'][property.name!='localStorage']:not(:function *)",
    },
    {
      // A failure downgraded to a warning is a failure nobody reads: `console.warn` handed to a Result's error
      // Side, an `onError`, or any other callback slot is the swallow the error-handling skill bans. A call to
      // `console.warn(…)` with a sentence of its own is a notice that no chain produced, and stays.
      message:
        "Don't hand `console.warn` to an error handler — a failure downgraded to a warning is one nobody reads. Use `console.error` (`.orTee(console.error)`, `.match(noop, console.error)`). See the error-handling skill.",
      selector:
        ":matches(CallExpression > MemberExpression.arguments, Property > MemberExpression.value)[object.name='console'][property.name='warn']",
    },
    {
      // Node concatenates an args array unescaped under `shell` and deprecates the pair (DEP0190). Two shapes stay:
      // A file spawned directly with its args — `pnpm` through `PNPM_FILE`/`PNPM_ARGS` in `scripts`, since the
      // `pnpm` on a Windows PATH is a `.cmd` shim only a shell resolves — and one command string under `shell`,
      // Which is what `crossOS` runs.
      message:
        "An args array under `shell` is deprecated (DEP0190) — spawn the file directly (`PNPM_FILE`/`PNPM_ARGS` for pnpm) or pass one command string.",
      selector:
        "CallExpression:matches([callee.name=/^(execFile|execFileSync|spawn|spawnSync)$/], [callee.property.name=/^(execFile|execFileSync|spawn|spawnSync)$/])[arguments.length>=3] > ObjectExpression.arguments > Property[key.name='shell']:not([value.value=false])",
    },
    {
      // A singleton with a name: it bypasses Pinia devtools, HMR and reactive reset, so shared reactive state is a
      // Pinia store instead (vue-composable-patterns).
      message:
        "`createSharedComposable` is banned — shared reactive state lives in a Pinia store. See the vue-composable-patterns skill.",
      selector: "CallExpression[callee.name='createSharedComposable']",
    },
    {
      // An array method hands its callback the index or accumulator as well as the item, so a bare reference forwards
      // Arguments its own signature never asked for. The three native coercion functions read one argument and ignore
      // The rest, which is why `unicorn/prefer-native-coercion-functions` requires them bare and they are
      // Excepted here. No array method takes a third argument, so a call with one is some other object's method of the
      // Same name.
      message:
        "Wrap a function passed to an array method — `(item) => fn(item)`, or `(accumulator, item) => fn(accumulator, item)` for `reduce`. A bare reference forwards the index. See the typescript skill's callbacks reference.",
      selector:
        "CallExpression[callee.property.name=/^(every|filter|find|findIndex|findLast|findLastIndex|flatMap|forEach|map|reduce|reduceRight|some)$/][arguments.0.type=/^(Identifier|MemberExpression)$/]:not([arguments.0.name=/^(Boolean|Number|String)$/]):not([arguments.2])",
    },
    {
      // Focus on appearing has one route, which the library's components give a call site as `is-autofocus`: a native
      // `autofocus` is ignored for what is added after the page loaded, and does not look at who is typing. The
      // Plugin's own `no-autofocus` is off for this, since it sees only a DOM element's attribute and this sees a
      // Component's too
      message:
        "Don't write `autofocus` on an element or a component. Give a library component `is-autofocus`, which the browser runs when a dialog opens onto it and `useAutofocus` runs when it mounts into a page, leaving a reader typing elsewhere alone. See the ui-library skill's fields page.",
      selector: "VAttribute:matches([key.name='autofocus'], [key.argument.name='autofocus'])",
    },
    {
      // An editor's own `autofocus` option takes focus on creation whoever holds it, and the same key in a template's
      // Object of bindings is the attribute again
      message:
        "Don't pass `autofocus` in an object. Give the rich text editor `focus-position`, or call `autofocusEditor` from an editor's `onCreate`, which leaves a reader typing elsewhere alone. See the ui-library skill's fields page.",
      selector: "Property[key.name='autofocus']",
    },
    {
      // A procedure whose handler inserts on conflict writes a row it creates when absent, so its name is the upsert's,
      // Not the update's. The name is what a caller and a tool reads the write as
      message:
        "A procedure that inserts on conflict is an upsert — name it `upsert*`, not `update*` (see the trpc skill's procedure naming).",
      selector:
        "Property[key.name=/^update[A-Z]/] > CallExpression[callee.property.name='mutation'] CallExpression[callee.property.name='onConflictDoUpdate']",
    },
    {
      // A computed reads its clock once, when it first runs, and not again as the clock moves: a `Date.now()` or `new
      // Date()` in its callback holds the reading until something else recomputes it. A ticking clock is a reactive
      // Source, such as `useNow` on a scheduler (`useCalendarClock`, `useCountdown`), which the computed reads as
      // A ref.
      message:
        "Don't read the clock inside a `computed` — it holds the reading it took first. Read a ticking clock instead (`useNow` on a scheduler, as `useCalendarClock` does).",
      selector:
        "CallExpression[callee.name='computed'] :matches(CallExpression[callee.object.name='Date'][callee.property.name='now'], NewExpression[callee.name='Date'][arguments.length=0])",
    },
    {
      // The empty string is the one empty value of an app-owned string, so every test for it is one shape, its
      // Truthiness, and a comparison with it gives that shape up. A field holding spaces is not blank, so text a
      // Person typed reads through `checkIsBlankText`, which a component may call where it may not trim. A
      // Comparison survives only where falsy values diverge (a union holding `0` or `false`), and the
      // Directive names that on its line
      message:
        'Check the empty string by truthiness — `if (value)`, `!value`, `.filter(Boolean)` — never compare it with `""`. Text a person typed reads through `checkIsBlankText(value)` from `@esposter/shared`, since a field holding spaces is not blank. Where falsy values diverge (a union holding `0` or `false`), disable this on the line with that reason. See the absent-values skill.',
      selector: "BinaryExpression[operator=/^[!=]==?$/]:matches([right.value=''], [left.value=''])",
    },
  ],
  files: SCRIPT_FILES,
  isTemplate: true,
};
