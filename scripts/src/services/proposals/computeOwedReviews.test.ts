import { computeOwedReviews } from "#src/services/proposals/computeOwedReviews";
import { EPOCH_DATE } from "#src/services/shared/fixtureConstants.test";
import { describe, expect, test } from "vitest";

describe(computeOwedReviews, () => {
  const area = "a";
  const shipDate = new Date(Temporal.Duration.from({ days: 1 }).total("milliseconds")).toISOString().slice(0, 10);
  const hash = "a";
  const otherHash = "b";

  test("owes a pass where the last ship is newer than the last pass", () => {
    expect.hasAssertions();

    expect(
      computeOwedReviews(
        [{ area, date: shipDate, hash, timestamp: 1 }],
        [{ areas: [area], date: EPOCH_DATE, hash: otherHash, timestamp: 0 }],
      ),
    ).toStrictEqual([{ area, lastPassDate: EPOCH_DATE, lastShipDate: shipDate }]);
  });

  test("owes a pass where no pass ever named the area", () => {
    expect.hasAssertions();

    expect(computeOwedReviews([{ area, date: shipDate, hash, timestamp: 1 }], [])).toStrictEqual([
      { area, lastPassDate: "", lastShipDate: shipDate },
    ]);
  });

  // A pass that deletes a superseded proposal ships and passes in one commit
  test("owes nothing where the last pass is the last ship's own commit", () => {
    expect.hasAssertions();

    expect(
      computeOwedReviews(
        [{ area, date: shipDate, hash, timestamp: 1 }],
        [{ areas: [area], date: shipDate, hash, timestamp: 1 }],
      ),
    ).toStrictEqual([]);
  });

  test("owes a pass where the last pass is another commit in the last ship's second", () => {
    expect.hasAssertions();

    expect(
      computeOwedReviews(
        [{ area, date: shipDate, hash, timestamp: 1 }],
        [{ areas: [area], date: shipDate, hash: otherHash, timestamp: 1 }],
      ),
    ).toStrictEqual([{ area, lastPassDate: shipDate, lastShipDate: shipDate }]);
  });
});
