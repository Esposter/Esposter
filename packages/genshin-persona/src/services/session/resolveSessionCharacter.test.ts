import type { PickRecord } from "#src/models/PickRecord";
import type { pickCurrentCharacter as basePickCurrentCharacter } from "#src/services/selection/pickCurrentCharacter";
import type { readPickRecords as baseReadPickRecords } from "#src/services/selection/readPickRecords";
import type { writePickRecords as baseWritePickRecords } from "#src/services/selection/writePickRecords";
import type { readPin as baseReadPin } from "#src/services/session/readPin";

import { createCharacter } from "#src/services/cards/createCharacter.test";
import { TEST_EPOCH_DATE } from "#src/services/constants.test";
import { resolveSessionCharacter } from "#src/services/session/resolveSessionCharacter";
import { beforeEach, describe, expect, test, vi } from "vitest";

const { pickCurrentCharacter, readPickRecords, readPin, writePickRecords } = vi.hoisted(() => ({
  pickCurrentCharacter: vi.fn<typeof basePickCurrentCharacter>(),
  readPickRecords: vi.fn<typeof baseReadPickRecords>(),
  readPin: vi.fn<typeof baseReadPin>(),
  writePickRecords: vi.fn<typeof baseWritePickRecords>(),
}));

// The state file stands in as an array every double reads and writes, which is what lets a second session write
// Into it while this one waits on its pick; the pick itself is the network the wait is on
vi.mock(import("#src/services/selection/readPickRecords"), () => ({ readPickRecords }));

vi.mock(import("#src/services/selection/writePickRecords"), () => ({ writePickRecords }));

vi.mock(import("#src/services/session/readPin"), () => ({ readPin }));

vi.mock(import("#src/services/selection/pickCurrentCharacter"), () => ({ pickCurrentCharacter }));

describe(resolveSessionCharacter, () => {
  const sessionId = "sessionId";
  // The three fields the record is written from
  const character = createCharacter({ displayName: "displayName", element: "element", name: "name" });
  const otherRecord: PickRecord = {
    displayName: " ",
    element: " ",
    isoDate: TEST_EPOCH_DATE.toString(),
    name: " ",
    sessionId: " ",
  };
  let pickRecords: PickRecord[] = [];

  beforeEach(() => {
    pickRecords = [];
    readPickRecords.mockImplementation(() => [...pickRecords]);
    writePickRecords.mockImplementation((records) => {
      pickRecords = [...records];
    });
    readPin.mockReturnValue(undefined);
  });

  test("keeps the record a session that started alongside it wrote while its own pick was in flight", async () => {
    expect.hasAssertions();

    pickCurrentCharacter.mockImplementation(() => {
      writePickRecords([...pickRecords, otherRecord]);
      return Promise.resolve({ character, loreFailure: "" });
    });

    await expect(resolveSessionCharacter([character], sessionId, TEST_EPOCH_DATE)).resolves.toStrictEqual({
      character,
      loreFailure: "",
    });
    expect(pickRecords).toStrictEqual([
      otherRecord,
      {
        displayName: character.displayName,
        element: character.element,
        isoDate: TEST_EPOCH_DATE.toString(),
        name: character.name,
        sessionId,
      },
    ]);
  });
});
