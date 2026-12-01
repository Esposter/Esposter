import type { ImaginariumCastCandidate } from "#src/models/imaginarium/ImaginariumCastCandidate";

import { Element } from "#src/models/shared/Element";
import { IMAGINARIUM_INVITE_COMPANION_EVENT } from "#src/services/imaginarium/constants";
import { IMAGINARIUM_DIFFICULTY, IMAGINARIUM_SEASON } from "#src/services/imaginarium/constants.test";
import { takeImaginariumCompanionEvent } from "#src/services/imaginarium/takeImaginariumCompanionEvent";
import { createSeededRandom } from "genshin-engine";
import { describe, expect, test } from "vitest";

describe(takeImaginariumCompanionEvent, () => {
  const candidates: ImaginariumCastCandidate[] = [
    { characterId: 10000001, element: Element.Pyro, level: 80 },
    { characterId: 10000002, element: Element.Hydro, level: 80 },
    { characterId: 10000003, element: Element.Cryo, level: 80 },
    { characterId: 10000004, element: Element.Pyro, level: 80 },
    { characterId: 10000005, element: Element.Hydro, level: 80 },
    { characterId: 10000006, element: Element.Cryo, level: 80 },
  ];

  test("a Companion event costs Fantasia Flowers", () => {
    expect.hasAssertions();

    const { flowerPrice } = IMAGINARIUM_INVITE_COMPANION_EVENT;

    expect(
      takeImaginariumCompanionEvent(
        IMAGINARIUM_INVITE_COMPANION_EVENT,
        flowerPrice,
        IMAGINARIUM_SEASON,
        IMAGINARIUM_DIFFICULTY,
        candidates,
        createSeededRandom(1),
      ),
    ).toStrictEqual({
      flowers: 0,
      isTaken: true,
      offers: [
        { characterId: 10000002, element: Element.Hydro, level: 80 },
        { characterId: 10000006, element: Element.Cryo, level: 80 },
        { characterId: 10000003, element: Element.Cryo, level: 80 },
        { characterId: 10000001, element: Element.Pyro, level: 80 },
        { characterId: 10000005, element: Element.Hydro, level: 80 },
        { characterId: 10000004, element: Element.Pyro, level: 80 },
      ],
    });
  });

  test("a paid event is refused without enough Fantasia Flowers", () => {
    expect.hasAssertions();

    const flowers = IMAGINARIUM_INVITE_COMPANION_EVENT.flowerPrice - 1;

    expect(
      takeImaginariumCompanionEvent(
        IMAGINARIUM_INVITE_COMPANION_EVENT,
        flowers,
        IMAGINARIUM_SEASON,
        IMAGINARIUM_DIFFICULTY,
        candidates,
        createSeededRandom(1),
      ),
    ).toStrictEqual({ flowers, isTaken: false, offers: [] });
  });
});
