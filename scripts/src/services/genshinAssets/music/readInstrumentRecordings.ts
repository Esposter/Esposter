/* oxlint-disable sequential-loops/no-await-in-loop -- Each step reads the last: a region already decoded is skipped,
   and a library file one region fetched is found in the cache by the next that names it, so one recording is fetched
   and decoded at a time */
import type { CataloguedInstrument } from "#src/models/genshinAssets/music/CataloguedInstrument";
import type { SampleRegion } from "#src/models/genshinAssets/music/SampleRegion";
import type { NoteEventTime } from "pitch-transcription/notes";

import { fetchSampleFile } from "#src/services/genshinAssets/music/fetchSampleFile";
import { readAudioSamples } from "#src/services/genshinParity/shared/readAudioSamples";
import { selectMusicSample } from "genshin-engine";
import { AUDIO_SAMPLE_RATE } from "pitch-transcription";

// The recordings an instrument plays a set of notes from, each decoded once at `AUDIO_SAMPLE_RATE`, by region
export const readInstrumentRecordings = async (
  { library, regions }: CataloguedInstrument,
  notes: NoteEventTime[],
): Promise<Map<SampleRegion, Float32Array>> => {
  const regionSamplesMap = new Map<SampleRegion, Float32Array>();
  for (const { amplitude, pitchMidi } of notes) {
    const region = selectMusicSample(regions, pitchMidi, amplitude);
    if (!region || regionSamplesMap.has(region)) continue;
    const samplePath = await fetchSampleFile(library, region.path);
    // A region's offset is where its sound starts, so its recording is read from there
    const samples = await readAudioSamples(samplePath, AUDIO_SAMPLE_RATE, region.offset);
    regionSamplesMap.set(region, samples);
  }
  return regionSamplesMap;
};
