import { advanceCommission } from "#src/services/commission/advanceCommission";
import { createCommission } from "#src/services/commission/createCommission.test";
import { describe, expect, test } from "vitest";

describe(advanceCommission, () => {
  const FINISH_PROGRESS = 3;
  const commission = createCommission(1, { finishProgress: FINISH_PROGRESS });

  test("should count the doings up to the finish count and hold there", () => {
    expect.hasAssertions();

    const progress = { commissionId: 1, count: 2, dealtRank: 1 };

    expect(advanceCommission(progress, commission, 1)).toStrictEqual({ ...progress, count: FINISH_PROGRESS });
    expect(advanceCommission(progress, commission, 5)).toStrictEqual({ ...progress, count: FINISH_PROGRESS });
  });
});
