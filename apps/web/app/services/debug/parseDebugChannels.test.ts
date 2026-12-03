import { DebugChannel } from "#src/models/debug/DebugChannel";
import { parseDebugChannels } from "#src/services/debug/parseDebugChannels";
import { describe, expect, test } from "vitest";

describe(parseDebugChannels, () => {
  test("a declared channel is switched on and an undeclared name around it is ignored", () => {
    expect.hasAssertions();

    expect(parseDebugChannels([DebugChannel.CollisionLayer, "NotAChannel", DebugChannel.EncounterLayer])).toStrictEqual(
      [DebugChannel.CollisionLayer, DebugChannel.EncounterLayer],
    );
  });

  test("no names switch nothing on", () => {
    expect.hasAssertions();

    expect(parseDebugChannels([])).toStrictEqual([]);
  });
});
