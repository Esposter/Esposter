# Value sets — design

## Context

The repository declares several hundred closed sets of named values: element kinds, permission bits, message types, achievement names, scene and texture keys. A set can be declared as an `enum` or as an `as const` object, and a merge by object spread lets a repeated key win silently. The decisions below settle the one form, how a member is typed, and the merge's check.

## Goals

- One declaration form for every set, in every package, loadable by every runtime the repository uses.
- The compiler, not a list, keeps the other form out.
- One merge, which refuses a collision in its type and at load.

## Decisions

### A set is an `as const` object with a type of the same name

```ts
export const ThemeMode = { Dark: "dark", Light: "light", System: "system" } as const;
export type ThemeMode = (typeof ThemeMode)[keyof typeof ThemeMode];
```

Call sites read exactly as an enum's (`ThemeMode.Dark`), `Object.values(ThemeMode)` is typed `ThemeMode[]`, and Zod reads the object directly (`z.enum(ThemeMode) satisfies z.ZodType<ThemeMode>`). It is plain JavaScript with types on top, so every runtime loads it, and it is the form the TypeScript handbook recommends for keeping code aligned with JavaScript. A numeric set (a permission bitfield) is the same object with number values. The rules that already govern a set stay as the typescript skill states them: members are PascalCase with the outside spelling kept in the value, a values array is exported only when something reads it, and a `Set` only when something asks `.has`.

**Rejected — keep `enum`, with the exception list:** two forms of one idea, the list goes stale whenever a graph changes what it loads, and an `enum` reaching a stripped graph fails only when that graph runs. **Rejected — a string-literal union with an `as const` array as the source:** there is no member to name, so every call site spells the literal and a rename is a search. **Rejected — the Zod schema as the source (`z.enum([...])`):** every module reading a set would load Zod, the plugins' bare-`node` graphs and the client's hot paths among them. **Rejected — a helper function that declares a set:** the two lines are the language's own idiom, and a helper would add a name to learn and nothing to check.

### A member used as a type is `typeof` the member

A discriminant reads `type: typeof SurveyNodeType.Text`. **Rejected — a type-only namespace beside each set, so `SurveyNodeType.Text` stays a type:** a type-only namespace is erasable, but it is a third declaration per set restating every member, which is the duplication this change removes.

### A plain literal assigns to a set

An `enum` is nominal: `"dark"` does not assign to `ThemeMode`. An `as const` object's type is the union of its values, so it does. This is accepted. The runtime value is identical, a rename of a value still fails every literal that spelled the old one, and `literal-union/no-string-literal-union` still keeps an inline union out of annotations. **Rejected — a type-aware rule requiring the member at every site:** there is no failure it would catch.

### `erasableSyntaxOnly` is the enforcer

The shared base (`packages/configuration/tsconfig.base.json`) and the web app's Nuxt TypeScript options (`apps/web/configuration/typescript.ts`) both turn on `erasableSyntaxOnly`. Nuxt generates four standalone tsconfigs and none extends the base, so the base alone would leave the app unchecked; `tsConfig.compilerOptions` reaches all four, and `apps/web/configuration/typescript.test.ts` holds the option there as it holds the other restated ones. The compiler refuses an `enum`, a namespace with runtime code, a parameter property and an `import =`. Nothing in the repository uses the other three today: every namespace is a type-only augmentation in a declaration file. The compiler sits first on the enforcement ladder (`openspec/specs/architecture/enforcement-ladder/design.md`), so no lint rule or list is written for it. With no form left that a stripped graph cannot load, nothing exists to keep an `enum` away from one: the typescript skill holds no list of `as const` exceptions, the persona plugin's copy of `genshin-text` is the source with only its alias re-aimed, and `ExportsGeneration`, which tsdown loads through stripping, is a value set like any other.

A set's key is named by the same lint rule an `enum` member was: `no-restricted-syntax` refuses a lowercase, underscored or all-capitals key on an exported PascalCase `as const` object whose values are string or number literals, so a relational read's `with` of booleans is not taken for a set (`scripts/src/services/oxlint/selectorBan/syntaxes/scriptRestrictedSyntaxes.ts`). The map rule reads `value-set-map/no-literal-map-key`.

### The merge refuses a collision, at every pair and at load

`mergeObjectsStrict` stays the one way to combine sets, since its callers merge sets a feature owns into the namespace they share and an exhaustive `switch` over one feature's subset still needs that subset as its own set. Its type compares every set with every other, so a key shared by any two makes the result `never`. Its runtime walks the keys once and throws an `InvalidOperationError` naming the repeated key, so a collision the type cannot see (a set built from a cast) fails when its module loads, in every test that imports it. The same merge serves maps keyed by a set's members (the clicker's upgrade map), which have the same hazard.

**Rejected — object spread (`{ ...A, ...B } as const`):** the later key silently wins, the defect this change fixes. **Rejected — declaring the whole namespace once and its subsets as arrays of its members:** the namespace would sit apart from the features owning its members, and every feature adding a member would edit one shared file.

```mermaid
flowchart LR
  F1[feature set] --> M{mergeObjectsStrict}
  F2[feature set] --> M
  F3[feature set] --> M
  M -->|"any two share a key"| T[type is never: the typecheck fails]
  M -->|"a cast hid it"| L[throws when the module loads]
  M -->|"no key repeats"| N[the namespace set]
  N --> Z["z.enum(namespace) at the boundary"]
```

### An ordered set declares its order once

`sorting/sort-objects` keeps a set's keys alphabetical, the right default for a set with no order, since a new member has one place to go. A set whose members have an authored order — a nav, a picker, the order a game lays a screen out in — is declared in that order and held `as const satisfies OrderedValueSet`, and its list is `Object.values` of the set, or `getKeys` where the list is of names. The sorting rule leaves a marked object as written, through the same scope that keeps a `defineCommand` call's arguments in order, and the key-casing selector reads through the marker. `OrderedValueSet` refuses an integer-like key, because JavaScript enumerates those first whatever order they were written in.

An order the values already imply — permission bits, breakpoint widths, prices — is sorted from the values and never listed. A subset chosen for one purpose (`ResolvedThemeModes`, `JOIN_PUBLISH_SOURCES`) is a different construct and stays a list, since a new member of its set is not owed a place in it.

**Rejected — a hand-written list beside the sorted set, checked for completeness by a type:** two declarations write every member twice, and a `satisfies` clause cannot name the type of the list it checks, so each check would need a generic function. **Rejected — a runtime test per list:** it pins the members it was written against. **Rejected — a sort key on each member:** inserting one renumbers the rest. **Rejected — turning sorting off for every set:** the marker keeps the default and names each exception where it is declared. **Rejected — an enforcer against a new hand-written list:** seeing that an array lists every member of a set declared in another file needs type information, and the lint keeps no type-aware rule of its own, so the convention is the typescript skill's and the review's.

### A set mirroring outside data is generated, not merged

The dungeons' texture and sound keys are one generated set, `DungeonsKeys`, which the generator writes from the dungeons' committed lock (`apps/web/shared/generated/hostedAssets/dungeonsLock.json`, read by the Nuxt module in `packages/hosted-assets/src/internal/module.ts`), so no hand-written list restates the names of the files in the hosted bucket. Where a set mirrors data the repository does not author, the generator that reads the data writes the one set, and the Tiled property types come from the Tiled project. The generators write the `as const` form (`createValueSetString`).

## Sources

- TypeScript handbook, [Enums — Objects vs Enums](https://www.typescriptlang.org/docs/handbook/enums.html): the `as const` object keeps a codebase aligned with JavaScript.
- TypeScript 5.8 release notes, [The `--erasableSyntaxOnly` Option](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-8.html): refuses `enum`, namespaces with runtime code, parameter properties and `import =`, so a file can be stripped to JavaScript.
- Node.js, [Modules: TypeScript — Type stripping](https://nodejs.org/api/typescript.html): an `enum` declaration needs transformation and errors under stripping, and the transform flag is removed.
- Zod, [Enums](https://zod.dev/api#enums): `z.enum` accepts an enum-like object literal.

## Key files

| Path                                                                           | Role                                                              |
| :----------------------------------------------------------------------------- | :---------------------------------------------------------------- |
| `packages/configuration/tsconfig.base.json`                                    | the base every package tsconfig extends; `erasableSyntaxOnly`     |
| `apps/web/configuration/typescript.ts`                                         | the Nuxt options reaching the app's four tsconfigs; the same flag |
| `scripts/src/services/genshinText/getPersonaModuleSource.ts`                   | the persona copy: the source, its alias re-aimed                  |
| `scripts/src/workspace/packages/packageScripts.test.ts`                        | strips every module a `node` script reaches                       |
| `packages/shared/src/util/object/mergeObjectsStrict.ts`                        | the one merge, throwing on a repeated key                         |
| `packages/shared/src/internal/util/types/MergeObjectsStrict.ts`                | its type, comparing every pair                                    |
| `packages/shared/src/util/types/OrderedValueSet.ts`                            | the marker of a set whose declaration order is its meaning        |
| `packages/shared/src/util/object/getKeys.ts`                                   | a set's keys in their declared order, typed as its keys           |
| `scripts/src/services/oxlint/sorting/checkIsUnsortedObject.ts`                 | the sorting rule's scope for objects whose order is their meaning |
| `apps/web/scripts/util/createValueSetString.ts`                                | the set generator                                                 |
| `scripts/src/services/oxlint/selectorBan/syntaxes/scriptRestrictedSyntaxes.ts` | the member-naming selector, on the object's keys                  |
| `scripts/src/oxlint/valueSetMap.ts`                                            | a constant map keyed by a set's members                           |
| `scripts/src/oxlint/literalUnion.ts`                                           | the literal-union rule, whose message names the new form          |
| `.agents/skills/typescript/references/value-sets.md`                           | the set conventions                                               |
