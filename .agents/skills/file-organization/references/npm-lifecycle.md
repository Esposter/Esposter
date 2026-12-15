# A package's life on npm

Read when a workspace package is created, renamed or removed and npm has to learn of it: a new name's first publish, its trust entry, a rename's old name, a removed package. The nightly release publishes every version after the first (`openspec/specs/architecture/release-flow/design.md`); this page owns the part no CI job can do, since each step below needs the owner's npm login and a one-time code.

## The order: the registry is synced before the remote runs

Every public package carries one version, and the registry holds that same version for all of them. The local sync comes first and the remote second: the owner makes a new name's first publish and registers its trust before the nightly, or a dispatch of `Release.yaml`, can tag a version over it. What a tag over a name npm has never seen leaves behind, and how it is recovered, is owned by the section "A new name the nightly reached first".

`pnpm release:sync` is the sync check, and the gate of `release:gate` right after the build (the script imports the built `@esposter/shared`), so a release stops before it bumps anything while npm lacks a public package's version. Step 3 below is the same question asked for the names to publish: `pnpm exec lerna publish from-package --dry-run --yes` lists exactly the names whose version is not on npm, and an empty list is a synced registry. It runs in the sitting a package is created and again before any dispatch. A list longer than the one name being published is no reason to publish them all, since `lerna publish from-package` publishes every name it lists: the names go out singly with `pnpm publish`, as "A new name the nightly reached first" does.

## Before any write

- `npm whoami` prints the owner. A 401 means the session is gone: the owner types `! npm login`.
- A write takes a one-time code from the owner's authenticator. A code lives about half a minute and serves every write inside that window, so the writes are chained in one command (the publish, then each trust) and a code is never put in a file, a memory or a commit.
- Node and `pnpm` come from the `vite-plus` bin on `PATH`; `npm` there is the one that has `npm trust` and `npm stage`.

## A new name, in this order

1. **A clean tree.** `git status --porcelain` is empty: lerna rewrites each manifest while it packs (`workspace:*` and `catalog:` become versions) and restores it afterwards.
2. **Build what ships.** `files` is `dist`, and a stale `dist` ships stale: `vp run build:packages`, or `pnpm -C packages/<name> build` for one.
3. **Ask lerna what npm lacks.** `pnpm exec lerna publish from-package --dry-run --yes` lists exactly the names whose version is not on npm, and only the new packages should appear. A dry run leaves the publish-time rewrite on those manifests, so restore each with `git checkout -- packages/<name>/package.json` and confirm `git status --porcelain` is empty again.
4. **Publish.** `pnpm exec lerna publish from-package --yes --otp=<code>`. A brand-new name gets its `0.0.0-stage` placeholder from the registry first (description "Temporary package placeholder for staged publishing"), and the real version follows within minutes. Lerna counts a rejected version as "already published", so its "Successfully published" list is not evidence; the registry is (step 5). The placeholder's own version is never published by hand: the registry refuses it with `403 You cannot publish using the version: 0.0.0-stage`.
5. **Prove it on the registry**, not with lerna and not with `npm view`, which keeps answering a 404 it saw earlier: `curl -s "https://registry.npmjs.org/<name>?t=$RANDOM"`, reading `versions` and `dist-tags.latest`. The packument lags for minutes after a publish, so a version still missing is waited on and re-read before another code is spent. If it stays missing, repeat step 4 with a new code: lerna answers "already published" for whatever landed. A package that depends on another new name resolves only once that name has its version.
6. **Register the trust**, one per new name, 2 seconds apart, in the same code window as step 4 when it is still live: `npm trust github <name> --file Release.yaml --repo Esposter/Esposter --allow-publish --allow-stage-publish --yes --otp=<code>`. Each prints an `id:`. `Release.yaml` is the one workflow named, since npm matches the workflow that started the run and not the reusable `FinishRelease.yaml`, and npm refuses the command without a permission flag. `npm trust list <name>` takes a code too. An entry that has not yet published expires after 48 hours.
7. **Run the pipeline now, not at the nightly, and only once the registry is synced** (step 3's check lists nothing). The last run's gate is read first (`gh run view <id> --log-failed`), since the dispatch repeats it. Then `gh workflow run Release.yaml --ref main`, and `gh run view <id>` until it completes. `version` gates and bumps (`forcePublish` moves every package together; a `feat` commit since the last tag makes the bump a minor, a breaking footer a major), `push` lands the version commit and its tag on `main`, and `finish` publishes through the trust entries with provenance. That first CI publish through each entry makes it permanent. Nothing lands on `ai/queue` between the dispatch and `push`: the review fast-forwards `main` with every queue commit, and `push` refuses a version commit made on an older `main` (`main moved since the version commit was made`). Nothing is pushed or tagged then, and the fix is a re-dispatch.
8. **Done** when the registry shows the new version on each new name with `dist.attestations` in its `dist`, and `git fetch origin main:main` brings the version commit local.

## A new name the nightly reached first

A release whose tag holds a name npm has never seen stops in `finish` with `E404 Not found`, its log naming the cause as `OIDC token exchange error - package not found`. lerna publishes in batches, so the names that went out before the failure are on the tag's version and the rest, the new name's dependents among them, are not; a plain re-run fails the same way. The sequence above runs from the tag rather than the tree, with these changes:

- Steps 2 to 4 are done in a worktree on a branch at the tag (`git worktree add -b <branch> <path> v<version>`), with `pnpm i --frozen-lockfile --ignore-scripts --filter "<name>..."`, then `@esposter/configuration` and the package built, so the version npm gets is the tagged code.
- The publish is that one package's own: `pnpm publish --access public --no-git-checks --otp=<code>` from its folder. A `lerna publish from-package` there would hand-publish every name of the tag without provenance.
- Step 7 re-runs the tag's failed `finish` (`gh run rerun <id> --failed`) instead of dispatching, or dispatches `Release.yaml`, whose `check` finds the unfinished tag, so `version` and `push` skip and `finish` publishes the tag's packages. Either way lerna skips the hand-published name and publishes the rest with provenance. The new name's entry turns permanent at the next release, and until then the hand-published version carries no attestation.
- The largest package can take a quarter of an hour or more to show in the packument after `finish` has logged it published, with its provenance entry already in the transparency log. Poll the registry rather than re-running the finish, which spends nothing but proves nothing sooner.

## A rename

The new name is a new package: the sequence above. The old name is kept: once the new name has a CI-published version and every published package that depended on the old name has a release depending on the new one, `npm deprecate "<old>@*" "Renamed to <new>" --otp=<code>`. A deprecation is reversed with an empty message and breaks no installed tree.

## A removal

No successor, so the package leaves npm as well as the workspace, in the change that removes it: `npm unpublish <name> --force --otp=<code>` where npm allows it ("What unpublishing costs, and when npm refuses it"), and `npm deprecate "<name>@*" "<why it is retired>" --otp=<code>` where it refuses, with the unpublish retried once it would pass. The session reads whether npm still serves the name and whether the test passes, then hands the owner the one command, since the code is the owner's.

## What unpublishing costs, and when npm refuses it

A rename ends in a deprecation, since published versions still ask for the old name; a removal ends in an unpublish. It cannot be undone: no version of the name can ever be published again, and the name is open to anyone after a day, so a stranger could publish under a name an install still asks for.

npm allows it only while every version is young and nothing depends on it, or while weekly downloads are few and nothing depends on it. Check the dependents first by scanning every published workspace package's versions for the name in `dependencies`, `peerDependencies`, `optionalDependencies` and `devDependencies`, since that is the check npm makes and a release of the dependent never clears it: every older version still names it. Then, in the same code window as the deprecation was, `npm unpublish <name> --force --otp=<code>`. A name with no dependents and only young versions is removed (the registry then answers 200 with an empty `versions`). A name that fails the test is refused with `E422` on the `DELETE` of its packument, and stays deprecated.

Clearing the dependents is not the whole test, and `E422` does not say which half failed. A dependent's older versions can be unpublished one by one (`npm unpublish <dependent>@<version> --otp=<code>`, each a loss for whoever pinned it), and the scan then finds none, yet the delete can still be refused. Read `https://api.npmjs.org/downloads/point/last-week/<name>` before spending a code, and try the delete only when the count is low (npm's policy names 300). The count is a trailing week, so a name nothing new installs falls under it by waiting, and the delete is retried then with a fresh code.
