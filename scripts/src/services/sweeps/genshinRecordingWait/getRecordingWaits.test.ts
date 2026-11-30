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

    expect(getRecordingWaits("/* Provisional: until the owed recording shows the icon */")).toStrictEqual([
      "1: until the owed recording",
    ]);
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

  // Each wording the one pattern reports, planted: against the narrower recipe each row fails, so each is a real catch
  test.each([
    [
      "until a recording measures it",
      "// Provisional: the place is a stand-in until a recording measures it",
      ["1: until a recording"],
    ],
    [
      "until a recording whose verb comes first",
      "// Provisional: the beam is held until the parity pass reads it off a recording",
      ["1: until the parity pass reads it off a recording"],
    ],
    [
      "a wait on a recording five words away",
      "// Provisional: its place waits on the wish's passes against a recording of the English client",
      ["1: waits on the wish's passes against a recording"],
    ],
    [
      "a wait on a measurement",
      "// Provisional: the shadow waits on a measurement of it from the two stills",
      ["1: waits on a measurement"],
    ],
    [
      "no recording shows a state",
      "// Provisional, as no recording shows a pin under the pointer",
      ["1: no recording"],
    ],
    [
      "no still in a list of rewards",
      "// Provisional: a two star tile is drawn as no reward list in a still shows one",
      ["1: no reward list in a still"],
    ],
    [
      "a reference read from no still",
      "// Provisional: its size is an estimate, read from no still or clip",
      ["1: no still"],
    ],
    [
      "an owed recording with words between",
      "// Provisional: the icon is the owed minimap recording's",
      ["1: owed minimap recording"],
    ],
    [
      "a no-recording marker a sentence back",
      "/* Provisional: the map's colours, measured off the game's map.\n   Hovered, the fill lightens, and no recording shows a mark lit */",
      ["2: no recording"],
    ],
  ])("reports %s", (_wording, source, expected) => {
    expect.hasAssertions();

    expect(getRecordingWaits(source)).toStrictEqual(expected);
  });

  // The sentences the pattern passes: no provisional marker, no recording noun, or a sentence that names the list
  test.each([
    ["an until with a clip that draws, unmarked", "// Clear until a clip draws it"],
    ["a no-clip state with no provisional marker", "// A state with no clip of those four gives the empty name"],
    ["an until whose recording ends, unmarked", "// the music dies away until the recording ends at 16.5"],
    [
      "a wait on a decode, unmarked",
      "// The fit waits on an ACL decode with the clip, whose curves are not decoded here",
    ],
    [
      "a near reference with no provisional note",
      "// It is a near reference, since no cleaner English footage was found",
    ],
    [
      "a value measured off a recording it is not waiting on",
      "// Provisional: the tracker's width, measured off a recording of the English client's HUD",
    ],
    ["a wait on the game's own icons", "// Provisional: the door's prompt waits on the game's own icons"],
    [
      "a wait that names the list",
      "// Provisional: the tracker waits on the tracker clip in the roadmap's References sought list",
    ],
    [
      "a no-recording sentence that names the list",
      "// Provisional, as no recording shows a pin under the pointer, in the roadmap's References sought list",
    ],
    [
      "a wait whose list is named across a wrapped line",
      "// Provisional: the value waits on a recording on the roadmap's References\n// Sought List",
    ],
  ])("passes %s", (_wording, source) => {
    expect.hasAssertions();

    expect(getRecordingWaits(source)).toStrictEqual([]);
  });
});
