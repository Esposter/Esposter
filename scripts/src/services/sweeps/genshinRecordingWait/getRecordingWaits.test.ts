import { getRecordingWaits } from "#src/services/sweeps/genshinRecordingWait/getRecordingWaits";
import { describe, expect, test } from "vitest";

describe(getRecordingWaits, () => {
  // A scan that reports nothing reads exactly like a clean tree, so it owes a planted violation it does report first
  test("reports a value that waits on a recording, with its line, across a wrapped comment", () => {
    expect.hasAssertions();

    expect(
      getRecordingWaits(
        "const a = 1;\n// Provisional: the place waits on\n//   a recording of the client\nconst b = 2;",
      ),
    ).toStrictEqual(["2: waits on a recording"]);
  });

  test("reports a stale name for the owed list", () => {
    expect.hasAssertions();

    expect(getRecordingWaits("/* until the owed recording shows the icon */")).toStrictEqual(["1: owed recording"]);
  });

  test("passes a sentence that names the References sought list, whatever clip it names", () => {
    expect.hasAssertions();

    expect(
      getRecordingWaits(
        "// Provisional: the prompt waits on the party prompt in the roadmap's References sought list, at 1080 high",
      ),
    ).toStrictEqual([]);
  });

  test("passes a recording that nothing is waiting on", () => {
    expect.hasAssertions();

    expect(getRecordingWaits("// the value is measured by a recording of the clip, in the game's frame")).toStrictEqual(
      [],
    );
  });
});
