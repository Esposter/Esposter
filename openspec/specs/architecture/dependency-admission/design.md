# Dependency Admission

Every version in the workspace lives in one place — the `catalog` block of `pnpm-workspace.yaml`, with `catalogMode: strict` so no package may pin its own. That single file makes the whole dependency surface readable in one sitting, which is what makes an initiative like this possible at all: the question "what are we paying for" has one answer, not fourteen.

This page owns the **rule** for what a third-party package must earn, and the **gap analysis** that applies it once. It is deliberately not a list of rewrites. Most of the catalog passes the test, several entries that look absorbable are the ones we most want to keep, and the honest output of the analysis is a short backlog rather than a long one — which lives on the roadmap of the area whose component carries the dependency, never here. When an item is big enough to need a design, it graduates to its own proposal page — this page never grows into the spec.

## What actually costs us

The instinct is that dependencies cost bytes. They mostly do not — the bundler drops what nothing imports, and the packages that dominate installed size are the engines we would never write: the game engine, the PDF renderer, the diagram renderer, the survey builder. Weight is a symptom worth reading, not the charge. The client bundle report finds the exception to read for: a library that keeps a whole namespace alive. `drizzle-orm`'s zod integration uses the zod namespace as a value, so a client that reaches drizzle through the schema barrel ships all of zod's locale modules as well. On the production client build zod's gzipped share of the entry chunk is a few times drizzle-orm's, and the two together are about a third of that chunk.

Three costs are real:

- **A behaviour we cannot change.** A library that owns DOM, keyboard handling and CSS decides the product's interaction model. When our answer to "make it behave the way the reference product does" is "the library doesn't do that", the library has taken a product decision away from us. This is the cost that matters, and it is the one the emoji work removed.
- **A version we do not control.** A wrapper is pinned behind the thing it wraps, so every upgrade of the underlying library waits for a maintainer who is not us. Refusing to wait means an `overrides` entry forcing the wrapper onto a renderer major it never declared. That works, but nothing except our own reading verifies that it does, and each renderer bump is us accepting that library's compatibility testing as our own. The [PDF viewer](../pdf-viewer/design.md) draws over the renderer directly for that reason, so a renderer bump answers to our own tests. Two of the page-builder plugins arrive at the same cost from the other direction, imported through `@ts-expect-error no d.ts file`.
- **A second way to do something we already do.** When two packages each do half of one job, a reader has to learn which one answers a question, and each brings its own dependencies to do its half. The PDF thumbnail and viewer are one renderer's components for that reason, with no wrapper between them and it.

Bytes, imports and call sites are the evidence; those three are the charge. A package that is large, old and imported once but costs us none of the three stays.

**The schema's share of the entry chunk stays, and so does the shape that puts it there.** A client that needs an entity's input model reaches its table's definition, and with it the zod locales. Removing that share would take a second client definition of each drizzle-bound entity, kept equal to its table by a test. That copy restates a description the schema already carries, so it is the declared copy the [write-once](../write-once/design.md) compass refuses: it grows with every entity, and the test that keeps it equal enforces its cost without removing it. The bundler already drops what an import does not reach, so no client schema entry or subpath is added either. The entry chunk keeps `drizzle-orm`'s schema core and the zod locales it reaches.

**A lazy import is kept only where the entry chunk shrinks.** `re2js` and `emojilib` were each measured as a lazy `import()` at their use sites, and neither is kept: both load in split chunks outside the entry, so a dynamic import moves no byte out of it. Each is a few tens of kilobytes gzipped, the same order as drizzle-orm's share, and converting either would make a synchronous compile or search asynchronous, a cost with nothing to show for it at startup.

**The starter email's reader stays out of the entry chunk.** Parsing the starter email goes through an HTML parser, and the reader with it costs about fifty kilobytes gzipped. The email editor is built from saved content without the starter, and only the email store's factory parses it, as the first content an editor holds before a saved email replaces it, so the reader runs in the editor's chunk and nothing in the entry reaches it. The export that saves an open email loads the email store with a lazy import, since the export menu is on every resource page and the store reaches the reader; that keeps the reader in a split chunk, and the entry chunk drops its bytes.

## The admission test

The same gate decides a package we are considering adding and one already in the catalog. Maintenance is an agent's compute rather than a person's time, so a small utility costs almost nothing to own, and owning it pays: it is rewritten to our conventions, built as ESM by our own tsdown, carries no CommonJS interop, and leaves every upstream issue fixed with a regression test naming it rather than inherited. What a dependency still buys is a size we would not write, a feed of fixes or data we would not otherwise see, and the tooling the rest of the pipeline stands on.

```mermaid
flowchart TD
  candidate["Catalog entry"]
  used{"Anything uses it: an import,<br/>a tool, a runtime load?"}
  platform{"The platform does it:<br/>node, the browser, the language?"}
  installed{"Something installed does it:<br/>vp, pnpm, the framework?"}
  heavy{"Engine, SDK, framework<br/>or tooling?"}
  feed{"Its value is a feed:<br/>security fixes or tracked data?"}
  watch{"An advisory or source watch<br/>can start an agent session?"}
  adapter{"Only connects two<br/>things we keep?"}
  remove["Remove"]
  usePlatform["Replace — platform"]
  useInstalled["Replace — installed"]
  keep["Keep"]
  absorb["Absorb into @esposter/shared<br/>or the lowest shared package"]
  thin["Thin — keep both engines,<br/>own the connection"]
  candidate --> used
  used -->|no| remove
  used -->|yes| platform
  platform -->|yes| usePlatform
  platform -->|no| installed
  installed -->|yes| useInstalled
  installed -->|no| heavy
  heavy -->|yes| keep
  heavy -->|no| feed
  feed -->|yes| watch
  watch -->|no| keep
  watch -->|yes| adapter
  feed -->|no| adapter
  adapter -->|yes| thin
  adapter -->|no| absorb
```

The order is the point: the platform and what is already installed come before any code of ours, and the only packages the gate keeps by category are the ones whose size or churn would make owning them a standing cost — engines, SDKs, the framework and the tooling, which is delegated rather than rebuilt. Everything else is a utility, and a utility is absorbed unless its value is a feed nobody would send us or it delivers substantial functionality we use, which the weighing below keeps. A package we want an opinion about is not deleted either: its engine stays and the connection is ours, which is the thin branch below.

### Nothing is free, absorbing included

Every dependency trades away control, a behaviour or a release we cannot change, and space, the client's bytes, the install and every package it reaches. Absorbing trades too: every replacement is code this repository carries, reviews and maintains for as long as it exists. The test weighs the two, and a package goes only when what we would write is small next to what leaves.

**A package delivering substantial functionality we use stays**, even when it is pure JavaScript and even when we use part of it: a file-format codec, a spatial or numeric algorithm, a serialization format, a dataset such as an icon set, emoji or a font, protocol cryptography, a plugin set the app renders. So does an **official plugin or module from the maintainers of an engine or the framework we keep**, such as an editor's own extensions or a framework's own modules, since it follows that engine's releases. Each stays until it measurably costs us something: the precedents below were absorbed for a cost met in this repository, a version held behind the framework, a runtime cost on every request, a behaviour we could not change, never for being a dependency.

**A package goes when what we would write is small next to what leaves:**

- **A thin connector.** Its own code is mostly wiring between things we already have.
- **A sliver of use.** We call a small part that a few lines replace, such as a user-agent table read for one device label.
- **A ride-along.** It is kept alive only by a package being absorbed, or used trivially, such as one operator over an engine's observables. A package kept because another needs it is that package's cost, so "Keep — free" is not a verdict: the ride-along is counted when its host is judged, and goes when the host goes.

**A seam that fights us**, with type shims, casts or CommonJS interop where our code meets the package, is a cost the weighing counts on the package's side. An absorbed utility with no engine of its own lands in `@esposter/shared`; one with a grammar, an engine or behaviour of its own becomes a headless workspace package; code only one app needs lands in that app.

### Adapters

An **adapter** is a package whose every runtime dependency and peer is already in the catalog, and whose own code does nothing but connect them — a test mock joining two libraries, a framework module joining a library to the framework's request and fetch primitives, a component wrapping an engine's view for the UI framework. It is the thin branch by construction: both engines stay, and what goes is the connection, which is small because the engines on either side already did the work.

An adapter is the cheapest item this page finds and the one that costs the most per line, because it sits on the seam between two things we upgrade independently. It is pinned behind both, it re-implements whatever it cannot reach through their public APIs, and the workarounds it forces land in our code rather than its own — a type shim for a declaration it inlined, a build entry it needed once, a test-only branch in production code because it could not serve what the real transport sends. The signal is mechanical — its manifest's dependencies against the catalog — so the survey below reads every entry for it rather than waiting for a symptom.

## The absorb score

`pnpm ai:dependencies:score` scores every catalog entry out of 100 for how sensibly it could be absorbed into our own code. A high score is a strong candidate, and each ledger verdict is read against it. Four dimensions, each read from something the repo already holds:

- **Size, 35.** The lines of the package's runtime module graph: its entry for the `import` condition (else `require`, else `default`, else `main`), followed through its relative imports. Declarations, source maps and minified copies are left out, so a package shipping CJS, ESM and UMD builds of one module is counted once. Fewer lines score higher.
- **Stability, 25.** Releases in the last two years. Few releases means little upstream to track once we own it.
- **Format, 20.** CommonJS scores highest, since our ESM build gains the most from owning it. Dual scores less, and ESM or types-only scores 0.
- **Self-containment, 20.** The package's own dependency count. None scores highest.

The package's own dependencies' lines, its importing files, the manifests that list it and its type shims are shown as unscored context, beside two costs the command measures from the install. The bundle is the gzipped bytes the package adds to the app's client build, read from the raw-data report the score asks its own `nuxt analyze` run for, since a run by hand writes the treemap the command serves instead: each module is attributed to the package it sits under in `node_modules`, a workspace package by its folder, or the app itself, and a package the client build does not contain reads as `not in client`. `--analyze` builds that report first; without it the score reads the last build's report and prints its age. `--sort bundle` orders the rows by it, and the report ends on its largest, each with the share of it in the entry chunk: the bundles holding the module the report marks as the entry, which every page loads. A share there is a cost a later load removes from every page, and it is read before a lighter engine is weighed. The install is the package's own bytes plus every package it reaches, each once, and flags a dependency another catalog entry also reaches. A type shim is a `declare module` over the package, or a `@ts-expect-error` or an `as unknown as` cast beside its import or call, and a package with shims is one absorbing it fixes at the root. The weights and bands are named in `scripts/src/services/dependencies/score/constants.ts`.

The command's Disagreements are rows to re-judge, never errors: a Keep whose reason is outside the exempt list (engine, SDK, framework, tooling, types, hold) that scores 60 or more is an absorb candidate its verdict missed, a Keep outside the shim-exempt reasons (engine, SDK, framework, tooling) that has type shims is one too, and an Absorb scoring under 30 is one the score does not back.

## The precedent

**The rule that generalises: keep the data and the hard algorithm, take back the layer that decided behaviour.** Absorbing a dataset would mean tracking its releases forever, and absorbing a general algorithm would mean writing it again, so neither is what makes a package wrong. The layer that decided behaviour is.

Each absorption's own page tells its story, and the shapes they take differ: [trpc-msw](../../trpc-msw/README.md) is a replacement that keeps both engines and writes only the connection; [trpc-nuxt-module](../../trpc-nuxt-module/README.md) is a framework integration, which a Nuxt module can do where a library cannot register itself; [pitch-transcription](../../pitch-transcription/README.md) is an absorption around a trained model, which keeps the weights as shipped data; [nuxt-security-module](../../nuxt-security-module/README.md) is a security-shaped absorption under the exception the stop list carries; [sanitize-html](../../shared/sanitize-html/design.md) is a parser replaced by the standard's own, with the upstream's bypass feed replaced by a watch; [drag reorder](../drag-reorder/design.md) is a package taken off the stop list by reading its item again; [panzoom](../../shared/panzoom/design.md) is a small interaction utility absorbed whole into `@esposter/shared`; [tresjs-nuxt](../../tresjs-nuxt/README.md) is a Nuxt module absorbed as an adapter that drops a devtools tab and the dependencies it pulled in; [charts](../charts/design.md) is a component wrapper absorbed as a component of the app; [about globe](../about-globe/design.md) is a rendering engine absorbed as a layer over three.js; [SigV4 signing](../../shared/sigv4/design.md) is a security-shaped utility whose feed is a frozen specification, so AWS's published signatures are its watch; [parse-tmx's tokenizer](../../parse-tmx/README.md) is a format parser absorbed because its one consumer reads a small subset, which took a Node `stream` stub out of the client and three quarters of the parser's bytes. [The device label](../../user/session-device-management/device-label/design.md) is the sliver of use named above: a table of our own over the stored agents, in place of a library whose catch-all matcher invented browsers. Its vocabulary is closed, so no feed is tracked, and the data-tracking clause is answered on that page. [grid-engine-headless](../../grid-engine-headless/README.md) is a Phaser plugin replaced by a headless core: the plugin's root imported Phaser at module scope, and its rxjs, mnemonist and tiled-property-flattener were the runtime cost, so the core imports no Phaser and its one runtime dependency is neverthrow, which the client already ships. The dungeon world draws it through a binding of its own. [vue-phaserjs's input](../../vue-phaserjs/input/design.md) is a plugin pack's sliver of use taken back: three of its plugins, a click outside, a slider and a virtual joystick, became functions over the scene's input, which took a forced security override and the pack's install with them.

## The stop list

These stay packages whatever their size or call-site count, so the initiative cannot talk itself into the expensive mistake later:

- **Engines.** Anything implementing a large algorithm as its product — the game, 3D, diagram, page-builder and editor runtimes. The survey runtime is the app's own, `packages/vue-survey-engine-headless`, rather than a dependency: the owner decided against a third-party survey engine, as the [survey form engine program](../../../changes/archive/2026-11-04-resource-survey-form-engine-program/design.md) records. The plugins around an engine are a separate question from the engine.
- **SDKs and the framework.** The cloud SDKs, the framework and its modules: their surface follows a service or a release train that changes without us.
- **Tooling.** The build, lint, test and type tooling the pipeline is built on, delegated to the tool rather than rebuilt (the `dependency-updates` skill owns its bumps).
- **Accessibility-shaped.** Anything whose real surface is focus management, ARIA and keyboard semantics — the component framework, the rich text and code editors. Our own version reliably ships worse here, because the part we would reimplement is the part we would not think to test.
- **A feed with no watch.** A security-shaped package (HTML sanitisation, auth, push encryption, rate limiting) is valuable for the bypasses researchers report to it, and a data-tracking one (media types, top-level domains, user agents, emoji) for the registry it follows. Either is absorbed only with that feed replaced: a security-shaped absorption carries the full upstream audit, a regression test for every in-scope defect and advisory, a security review, and a watch on the upstream's GitHub advisories that starts an agent session to port each new fix; a data-tracking one becomes a generator over the registry's own source, rerun when the source changes. [nuxt-security-module](../../nuxt-security-module/README.md), which replaces `nuxt-security`, is the first security-shaped absorption.

## The register and the score

Every catalog entry's verdict is a row in `.agents/ledgers/dependencies.md`, with its reason. The catalog derives the rows, so a new dependency opens there unjudged and nothing goes untracked. `pnpm ai:dependencies:score` scores every entry out of 100 for how sensible absorbing it is — its lines of code, its releases over the last two years, whether it is CommonJS, and its own dependency count — and lists where the score disagrees with the ledger's verdict. The score ranks; the verdict decides, because only the gate above tells an engine from a utility.

## Gap analysis

The ledger is the gap analysis, one verdict per entry. What it cannot hold is a finding about a cluster, and three clusters are recorded here.

A `@types/x` entry is read against the package it types rather than against a call site of its own: one whose runtime package now ships its own declarations is residue, and one whose major trails the package it types is describing an API we no longer install.

The component wrappers are the one thinning left open: each mounts one engine's view and does nothing else, and each is replaced by a component of the app's own over the same engine, as the standard below sets out.

The about page's decorative gem is the other case, and it is decided rather than open. The gem's packages, which the ledger holds as kept, cost more than the 3D engine the globe already ships, and the gem earns them: it is the page's one visual, not a wrapper over an engine the app could write itself. The packages stay for as long as the gem does, and a removal of the gem is what reopens them.

## Executing an absorption

An **absorption** is the whole move from a catalog entry to code of our own, and it runs in named stages. The gate is the point of the first half — most items never reach a proposal, and one that does is a case where behaviour is being _designed_ rather than merely relocated. The upstream audit and the residue sweep are the point of the second, because they are the two stages that decide whether the absorption is _complete_ rather than merely compiling.

```mermaid
flowchart TD
  survey["Survey<br/>the catalog, adapters first"]
  gate{"Gate<br/>the admission test"}
  enforcer["allowed entry in<br/>depend/ban-dependencies"]
  audit["Upstream audit<br/>every issue, open and closed"]
  spec["Own proposal page<br/>when behaviour is designed"]
  build["Build behind the existing call site<br/>a regression test per fixed issue"]
  swap["Swap<br/>call sites, catalog entry, lockfile"]
  residue["Residue sweep<br/>every workaround it forced on us"]
  verify["Verify<br/>typecheck, lint, the touched tests, the measured upgrade"]
  survey --> gate
  gate -->|keep| enforcer
  gate -->|absorb or thin| audit
  audit -->|behaviour to design| spec
  audit -->|relocation| build
  spec --> build
  build --> swap
  swap --> residue
  residue --> verify
  enforcer --> verify
```

- **Upstream audit.** The package's issue tracker is read whole, open and closed, before anything is written. The tracker is where every bug the replacement could reintroduce is already written down, and where the workarounds in our own code are explained; an absorption that skips it rebuilds the package's known bugs along with its features. Every issue gets one verdict from the triage below. The in-scope verdicts, a defect fixed or a feature implemented or declined, are recorded in the replacement's own spec, each linked to its issue with its proof; that page is where the next reader of a stranded upstream link finds out what became of it. The other verdicts are counted by class in the same spec, with the tracker linked as the record of each item, so the spec states what the replacement does rather than copying the tracker.
- **Design survey.** An absorption whose output is an interface a person sees surveys its design sources before its first template is written, and records the sources in the replacement's design page. The sources are the list in `openspec/specs/architecture/design-sources/design.md`, and the procedure is the `dependency-absorption` skill's `references/design-survey.md`.
- **Residue sweep.** An adapter's cost is mostly in our code rather than its own, so deleting it is not finished at its last import. Every `@TODO` citing its tracker, every type shim for a declaration it shipped, every build or pre-bundle entry that named it, every test-only branch in production code that existed to accommodate it is deleted or given its real reason — in the commit that deletes the catalog entry, because the next reader has no way to tell a stranded workaround from a live one.

Two rules bind the whole pipeline. **The catalog entry is deleted in the same commit that removes its last import** — a dependency kept "until we are sure" is a dependency nobody removes, and the lockfile is the record of what we actually stopped paying for. And **a thinning is built behind the call site it will replace**, so the swap is one import change and the revert is one import change. A rewrite landing as a big-bang replacement of a working feature is how this initiative would earn a bad reputation. The verify stage measures the upgrade the standard below demands: the replacement's gzipped client bytes and runtime cost against the package's, read with the absorb score's own measures. An absorption that is better on nothing it set out to improve, or worse on something it did not set out to trade, is reworked before the catalog entry goes. The `dependency-absorption` skill owns how each stage is run, and the rewrite rule the build stage follows.

### The standard an absorption meets

A small utility we have no opinion about lands in `packages/shared` and is done when its call sites are. A replacement with an engine of its own — a grammar, an interpreter, a numeric library — is a workspace package even with one consumer, because every app and package imports shared, and code that would grow its bundle for the consumers that never call it is no small utility; the math expression compiler that replaces mathjs is one. An adapter is different: it is a seam generic over two engines, so it is absorbed as **a workspace package of its own**, publishable, and held to a higher bar than the package it replaces — **an upgrade, with every issue in its scope closed**. Matching the upstream package is never the goal. An absorption exists to be better in what a measurement can show — the gzipped bytes it adds to a client, its runtime cost, its type safety and the size of the surface a reader has to learn — and to follow our conventions where the upstream does not. The upstream's recorded behaviour is evidence of what its users needed, and an oracle where a test of it is worth keeping, never a checklist: the surface is what the designed behaviour needs, a feature no design of ours calls for is not built, and a quirk is copied only when it is also the better design. Every deliberate difference is recorded with its reason in the replacement's spec, and so is what was left out, so the next consumer — ours or anyone's — finds a decision and not a gap. Nothing is carried over only because the upstream had it: a shape an engine has deprecated is never carried over, because the replacement carries only the latest shapes and no debt the upstream package was carrying for its own older users. How the replacement is written is the `dependency-absorption` skill's rewrite rule, not this page's.

A **component wrapper** — an adapter whose only connection is mounting one engine's view as a component — is the exception to the package. It is absorbed as **a component of the app that mounts it**, because once it is ours the generality is gone: what it adds over the engine is the app's styling, the theme handoff and where the engine sits in the component's lifecycle, and a package would carry a styling contract no other consumer wants. It follows the engine rather than the wrapper's copy of it: every option reaches the engine as given and the engine's instance is handed out, so nothing the wrapper proxied is out of reach, and nothing it re-emitted is copied a second time. The engine mounts once the component does and draws nothing on the server, so no build entry, pre-bundling exclusion or client-only shell is needed for it. Its capability page carries the same upstream audit an adapter's spec does.

**Behaviour of its own makes the rewrite a package again.** Sometimes the rewrite holds logic that another consumer would otherwise rebuild: an algorithm, such as a grid's placement, or the state that a viewer's controls drive. That half becomes a headless workspace package, published and carrying no styling. It is the skeleton, in the way `@vuetify/v0` is the skeleton under the UI library, and the app's component styles it. The case against a package was the styling contract, and a headless package carries none. A rewrite that is only the mount, like the charts or the code view, stays an app component.

### Triage

Each upstream issue is reproduced or read against the source before it is given a verdict, and a verdict without its evidence is not one. The order matters: the first question is whose code the behaviour lives in, because an issue filed against the adapter is often the adapter being blamed for a dependency on either side of it.

```mermaid
flowchart TD
  issue["Upstream issue"]
  real{"A real defect or<br/>missing feature?"}
  whose{"Does the behaviour live<br/>in the adapter's code?"}
  kind{"Defect or feature?"}
  fixed{"Fixed by a later<br/>release?"}
  job{"Which job does<br/>the verdict serve?"}
  falsePositive["False positive"]
  outOfScope["Out of scope"]
  defect["In scope — defect"]
  feature["In scope — feature<br/>implemented and tested"]
  issue --> real
  real -->|no| falsePositive
  real -->|yes| whose
  whose -->|"no — a dependency on either side"| outOfScope
  whose -->|yes| kind
  kind -->|defect| fixed
  kind -->|feature| feature
  fixed -->|no| defect
  fixed -->|yes| job
  job -->|"admission or bump"| falsePositive
  job -->|absorption| defect
```

- **In scope — defect.** Reproduced against the upstream package first, so the regression test is known to fail on the code it replaces, then fixed. The test names the issue.
- **A defect a later release already fixed.** Its class depends on the job the verdict serves. An admission or a bump keeps the dependency and inherits the release's fix, so the report is a false positive, linked to the release. An absorption replaces the dependency with code of our own, and the rewrite inherits none of the fix, so the report is in scope, defect: its regression test, which passes on the upstream package, is kept there as the pin.
- **In scope — feature.** Wanted by our design: implemented and tested. A feature the audit judges over-engineering, or that no design of ours needs, keeps that verdict and is not built, whether or not the replaced package offered it.
- **Out of scope.** The behaviour lives in a dependency on either side — the framework, the security middleware, the engine. The verdict names that owner, and whatever constraint it leaves us is recorded on the page that owns our side of it. One issue can split: the part in the adapter's code is fixed, and the part in its neighbour is out of scope.
- **False positive.** A usage question, a documentation gap, a duplicate, or a defect a later release already fixed on an admission or a bump (sorted by the bullet _A defect a later release already fixed_). The verdict says which, and links the evidence — the answering comment, the duplicate, the release.

## Handing the standing part to the enforcer

The recurring half of this work is already automated and should stay that way. `depend/ban-dependencies` runs over every `package.json` in the repo and fails lint on a dependency with a native or simpler replacement, and its `allowed` option names the ones we have decided to keep anyway. That is the mechanism that stops the catalog re-growing, and it is why this page is a one-time analysis rather than a standing sweep.

So the follow-through from any decision here is an `allowed` entry carrying the reason, or nothing at all. A package we consciously keep against the enforcer's advice belongs on that list; a package we absorb disappears from it. Neither is a docs edit.

The catalog's own standing check is `scripts/src/workspace/packages/deprecatedPackages.test.ts`, which fails on a direct dependency npm has deprecated, and `supersededPackages.test.ts`, which fails on a predecessor the superseded map names. Both run offline in the workspace suite.

## Key files

| File                                                        | Role                                                                              |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `pnpm-workspace.yaml`                                       | The catalog — every version in the workspace, under `catalogMode: strict`         |
| `scripts/src/workspace/packages/bannedDependencies.test.ts` | The ban on every manifest, read from `module-replacements`' recorded replacements |
| `packages/shared/src`                                       | Where an absorbed utility lands                                                   |
| `scripts/src/services/dependencies/score`                   | The absorb score, its dimensions and the disagreement filter                      |
| `apps/web/app/services/message/emoji`                       | The precedent — data and search engine kept, behaviour taken back                 |
