import type { ReviewSettlementDisposition } from "#src/models/review/ReviewSettlementDisposition";

export const checkIsSettlementComplete = (findingCount: number, dispositions: ReviewSettlementDisposition[]): boolean =>
  dispositions.length === findingCount &&
  dispositions.every(({ index }) => index < findingCount) &&
  new Set(dispositions.map(({ index }) => index)).size === findingCount;
