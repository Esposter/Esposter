# Verify and retirement

Read when a key or a dataset is retired, or `verify` and `prune` run.

The one-line rules are in `SKILL.md`; this page is their reasoning.

A key is retired by deleting its lock line, an area's older ground and a region's plateau by the fit that publishes the pieces in their place (`scripts/src/services/genshinAssets/fit/selectRetiredGroundKeys.ts`), and a dataset by removing its `GameDataset` member; `genshin:data prune` runs on demand and takes only a game data object no live lock has named and that is older than `HOSTED_ASSET_RETENTION_MS` (`scripts/src/services/hostedAssets/constants.ts`).
