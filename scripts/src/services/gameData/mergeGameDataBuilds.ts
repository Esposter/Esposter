import type { GameDataBuild } from "#src/models/shared/GameDataBuild";

// Several builds as one: their notes in order, every record and index each publishes under its key, and every key each
// Retires
export const mergeGameDataBuilds = (builds: readonly GameDataBuild[]): GameDataBuild => ({
  indexes: Object.fromEntries(builds.flatMap(({ indexes = {} }) => Object.entries(indexes))),
  notes: builds.flatMap(({ notes }) => notes),
  objects: Object.fromEntries(builds.flatMap(({ objects }) => Object.entries(objects))),
  retired: builds.flatMap(({ retired = [] }) => retired),
});
