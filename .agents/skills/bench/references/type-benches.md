# Type benchmarks

Read when measuring what a type costs the compiler, adding a `*.typebench.ts`, or changing the `bench:types` runner or its committed `*.typebench.md` results.

A type bench measures the compiler, not the runtime. `pnpm bench:types` (root or `scripts`) counts the Types and Instantiations each case adds over its file's own header, using the `tsrs` this repo typechecks with and nothing older. Its counts are `tsrs`'s, which differ from the `typescript` bridge's on the same program, so a count is compared only with another from `tsrs`. Those counts are deterministic for a compiler version, so they are exact, which a time never is.

## The file

- `Foo.typebench.ts` sits beside the type it measures, as `packages/vue-block-editor-headless/src/models/BlockChildren.typebench.ts` does for `BlockChildren.ts`.
- The imports and fixtures sit at the top, defined or imported. Each case is one `export type <CaseName> = <expression>;` over them. Every other top-level statement is the shared header, and a case refers to no other case.
- The fixture is `packages/shared/src/util/types/TypeBench.fixture.ts`: four levels of objects, arrays, optional and nullable fields, and a `Date`.
- A mapped type is read down to a leaf in its case (`DeepOmit<…>["members"][number]["profile"]["links"][number]`). The checker resolves a mapped alias's members lazily, so an alias nothing reads counts only its head: `DeepOmit` measured that way counts a few dozen types, and read to the leaf it counts nearly two orders of magnitude more. A bare reference is refused by `no-restricted-syntax` in `scripts/src/services/oxlint/selectorBan/syntaxes/restrictedTypeBenchSyntaxes.ts`.

## The run

- Each case is one program: the header plus that alias. The header alone is the baseline, and a row is the case's counts minus the baseline's, so the imports and the lib they pull in cancel.
- The program is measured under the package's own options, read through `tsrs -p <tsconfig> --showConfig` (`tsrs` supports it from 7.1.0-beta.tsrs4), and passed to `tsrs` as command-line flags. A project run (`-p`) printed zero Types and Instantiations under the tsgo-backed compiler, whatever the program, so a program is run as a file; `tsrs` was not tried on a project. `composite`, `declaration`, `incremental`, `isolatedDeclarations` and `types` are not passed: `composite` demands every imported file be listed, and a package's `types: []` becomes an empty `--typeRoots`, which loads no ambient declarations.
- A program with a diagnostic throws rather than being measured.
- The result is `Foo.typebench.md` beside the source: the compiler version, then a table of case, types and instantiations. Its columns are padded the way the formatter lays a table out, so a format pass never rewrites it. Check time is left out as noise.

## The result

- `pnpm bench:types` measures every case, the programs side by side, and rewrites each `*.typebench.md`; what a type change did to its counts is the diff. It is a tool for the session optimising a type, and no test or CI step compares the committed counts, so a result's counts are as current as the last session that ran it.
- The compiler version is written into each file, so a compiler bump shows in the diff of every result. `scripts/src/benchTypes/typeBenchResults.test.ts` fails a result whose compiler line names an older `tsrs` than the one installed, so a bump without a regeneration cannot land.

## Code

- The runner is `scripts/src/benchTypes/index.ts`; its services are `scripts/src/services/benchTypes/`, and its models `scripts/src/models/benchTypes/`.
