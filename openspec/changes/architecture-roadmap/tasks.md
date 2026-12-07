# Roadmap

## Continuous integration

- [ ] **A lockfile push saves the Vitest module cache, or the design stops saying it does.** [CI caches](../../specs/architecture/ci-caches/design.md) says a lockfile change is a run of every test file and so saves the module cache under the new lockfile key. The workflow does not do that: the save step in `.github/workflows/CI.yaml` runs only where the test base is empty, and a push that changes `pnpm-lock.yaml` finds a base from an earlier successful push run, so its shards run only the files the change reaches and save nothing until the nightly run. Either the lockfile joins the triggers that force a run of every file, which costs a full suite on each dependency push and is the owner's call, or the design's sentence is corrected to say the copy is refilled by the nightly run. Done when the workflow and the design agree, and the choice is recorded in the design's `Notes`.
