import type { ReadSet } from "#src/models/realtime/ReadSet";

import { shiftLevel } from "#src/services/realtime/shiftLevel";

export const getShiftedReadSet = (readSet: ReadSet, offset: number): ReadSet => ({
  ...readSet,
  filters: readSet.filters.map((filter) => ({ ...filter, level: shiftLevel(filter.level, offset) })),
  joins: readSet.joins.map((join) => ({
    ...join,
    left: { ...join.left, level: shiftLevel(join.left.level, offset) },
    right: { ...join.right, level: shiftLevel(join.right.level, offset) },
  })),
  occurrences: readSet.occurrences.map((occurrence) => ({
    ...occurrence,
    level: shiftLevel(occurrence.level, offset),
  })),
});
