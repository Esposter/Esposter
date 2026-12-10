import type { ScheduledMusicSegment } from "#src/models/audio/ScheduledMusicSegment";

import { collectMusicNotes } from "#src/audio/collectMusicNotes";
import { describe, expect, test } from "vitest";

describe(collectMusicNotes, () => {
  const instrument = {
    attack: 0,
    decay: 0,
    harmonics: [0],
    level: 0,
    noiseBands: [],
    recordingLevel: 0,
    recordings: [],
    release: 0,
    sustain: 0,
    tuning: 0,
  };
  const scheduledSegment: ScheduledMusicSegment = {
    segment: {
      duration: 0,
      expression: [],
      voices: [
        {
          instrument,
          notes: [
            { duration: 0, pitch: 0, start: 0, velocity: 0 },
            { duration: 0, pitch: 0, start: 2, velocity: 0 },
          ],
        },
      ],
      volume: 0,
    },
    start: 1,
  };

  test("plays each note at its segment's start plus its own", () => {
    expect.hasAssertions();

    expect(collectMusicNotes(scheduledSegment, 0, 10).map(({ time }) => time)).toStrictEqual([1, 3]);
  });

  test("keeps only the notes that start within the range", () => {
    expect.hasAssertions();

    expect(collectMusicNotes(scheduledSegment, 2, 10).map(({ time }) => time)).toStrictEqual([3]);
  });
});
