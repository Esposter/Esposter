import type { ScheduledMusicNote } from "#src/models/audio/ScheduledMusicNote";
import type { ScheduledMusicSegment } from "#src/models/audio/ScheduledMusicSegment";

// Every note of a scheduled segment that starts within [from, to), in seconds from its playlist's first pass's start,
// Each at its segment's start plus its own
export const collectMusicNotes = (
  { segment, start }: ScheduledMusicSegment,
  from: number,
  to: number,
): ScheduledMusicNote[] => {
  const due: ScheduledMusicNote[] = [];
  for (const [voiceIndex, voice] of segment.voices.entries())
    for (const note of voice.notes) {
      const time = start + note.start;
      if (time >= from && time < to) due.push({ note, time, voice, voiceIndex });
    }
  return due;
};
