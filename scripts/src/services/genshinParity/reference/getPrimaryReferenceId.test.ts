import type { ParityReference } from "#src/models/genshinParity/shared/ParityReference";

import { getPrimaryReferenceId } from "#src/services/genshinParity/reference/getPrimaryReferenceId";
import { describe, expect, test } from "vitest";

describe(getPrimaryReferenceId, () => {
  const SCREEN_NAME = "a";
  const SOURCE = " ";
  const PENDING_REASON = " ";
  const REGION = { height: 0, width: 0, x: 0, y: 0 };
  // An entry overrides the fixture's props by naming any, so the presence of `props` alone is what the pick reads
  const PROPS = {};
  const WHOLE_REFERENCE = { screen: SCREEN_NAME, source: SOURCE } satisfies ParityReference;
  const REGION_REFERENCE = { ...WHOLE_REFERENCE, region: REGION } satisfies ParityReference;
  const PROPS_WHOLE_REFERENCE = { ...WHOLE_REFERENCE, props: PROPS } satisfies ParityReference;
  const PROPS_REGION_REFERENCE = { ...REGION_REFERENCE, props: PROPS } satisfies ParityReference;
  const PENDING_REFERENCE = { pending: PENDING_REASON, screen: SCREEN_NAME } satisfies ParityReference;
  const cases: [string, [string, ParityReference][], string][] = [
    [
      "a whole-screen entry with no props override, over a props override listed before it",
      [
        ["a", PROPS_WHOLE_REFERENCE],
        ["b", WHOLE_REFERENCE],
      ],
      "b",
    ],
    [
      "the first entry with no props override, where none of them is whole-screen",
      [
        ["a", PROPS_WHOLE_REFERENCE],
        ["c", REGION_REFERENCE],
        ["d", PROPS_REGION_REFERENCE],
      ],
      "c",
    ],
    [
      "the first whole-screen entry, where every entry overrides props",
      [
        ["d", PROPS_REGION_REFERENCE],
        ["a", PROPS_WHOLE_REFERENCE],
        ["e", PROPS_WHOLE_REFERENCE],
      ],
      "a",
    ],
    [
      "the first entry, where every entry overrides props and none is whole-screen",
      [
        ["d", PROPS_REGION_REFERENCE],
        ["f", PROPS_REGION_REFERENCE],
      ],
      "d",
    ],
    [
      "a plain whole-screen entry, where a plain region entry is listed before it",
      [
        ["c", REGION_REFERENCE],
        ["b", WHOLE_REFERENCE],
      ],
      "b",
    ],
    [
      "a live entry over a pending one listed before it",
      [
        ["g", PENDING_REFERENCE],
        ["c", REGION_REFERENCE],
      ],
      "c",
    ],
    [
      "the first pending entry, where the variant holds no live one",
      [
        ["h", PENDING_REFERENCE],
        ["i", PENDING_REFERENCE],
      ],
      "h",
    ],
  ];

  test.each(cases)("should pick %s", (_title, entries, expected) => {
    expect.hasAssertions();

    expect(getPrimaryReferenceId(entries)).toBe(expected);
  });
});
