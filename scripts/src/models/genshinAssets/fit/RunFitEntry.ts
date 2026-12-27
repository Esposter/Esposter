import type { DryRunOptions } from "#src/models/shared/DryRunOptions";
import type { GameDataBuild } from "#src/models/shared/GameDataBuild";

// A fit as `runFits` takes it: its name, which `--only` selects, the function that fits its records, and its options.
// The function is handed the records the run's earlier fits returned, which are published only once every fit has run,
// And none when it is called outside a run.
// An opt-in fit reads an export the install must make first, so it runs only when it is named
export type RunFitEntry = readonly [
  name: string,
  fit: (options: DryRunOptions, fittedObjects?: Readonly<GameDataBuild["objects"]>) => Promise<GameDataBuild>,
  options?: { isOptIn: boolean },
];
