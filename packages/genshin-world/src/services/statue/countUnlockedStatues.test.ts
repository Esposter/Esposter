import { countUnlockedStatues } from "#src/services/statue/countUnlockedStatues";
import { describe, expect, test } from "vitest";

describe(countUnlockedStatues, () => {
  test("each statue counts, of The Seven or of the New Moon, and no other landmark does", () => {
    expect.hasAssertions();

    expect(
      countUnlockedStatues([
        "domain-entrance-1",
        "liyue-seven-statue-1",
        "liyue-seven-statue-2",
        "liyue-waypoint-1",
        "nod-krai-new-moon-statue-1",
      ]),
    ).toBe(3);
  });
});
