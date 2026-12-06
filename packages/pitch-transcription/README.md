# pitch-transcription

[![Apache-2.0 licensed][badge-license]][url-license]
[![NPM version][badge-npm-version]][url-npm]
[![NPM downloads][badge-npm-downloads]][url-npm]
[![NPM Unpacked Size (with version)][badge-npm-unpacked-size]][url-npm]

This package finds the notes played in a recording, with each note's pitch, start, length, loudness and pitch bend. It uses Spotify's Basic Pitch model on ONNX Runtime, and it can write them as a MIDI file.

Design notes live in [the specs](https://github.com/Esposter/Esposter/tree/main/openspec/specs/pitch-transcription).

## Table of Contents

- 🚀 [Getting Started](#getting-started)
- 🧩 [Key Exports](#key-exports)
- ⚖️ [License](#license)

---

## <a name="getting-started">🚀 Getting Started</a>

```bash
pnpm i pitch-transcription onnxruntime-common onnxruntime-node
```

```ts
import { InferenceSession } from "onnxruntime-node";
import { fileURLToPath } from "node:url";
import {
  addPitchBends,
  convertNotesToSeconds,
  createNotes,
  MODEL_URL,
  readModel,
  writeMidi,
} from "pitch-transcription";

// Under Node, the session reads the shipped model file.
// In a browser, `InferenceSession.create(servedModelUrl)` from `onnxruntime-web` is used instead
const session = await InferenceSession.create(fileURLToPath(MODEL_URL));
// One channel at 22050 Hz as a Float32Array, or an AudioBuffer at 22050 Hz with any number of channels
const readings = await readModel(session, samples, (_windowReadings, progress) => console.log(progress));
const notes = createNotes(readings, { minNoteLength: 11 });
const bentNotes = addPitchBends(readings.contours, notes);
const timedNotes = convertNotesToSeconds(bentNotes);
// Each note's startTimeSeconds, durationSeconds, pitchMidi, amplitude and pitchBends
const midiBytes = writeMidi(timedNotes);
await session.release();
```

If a worker or a server already holds the readings, import note creation from `pitch-transcription/notes`. That subpath never loads ONNX Runtime.

`pitch-transcription` takes `onnxruntime-common` as a peer. Choose the runtime that the session runs on: `onnxruntime-node` under Node, or `onnxruntime-web` in a browser.

## <a name="key-exports">🧩 Key Exports</a>

| Export                  | Kind     | Purpose                                                                                                            |
| :---------------------- | :------- | :----------------------------------------------------------------------------------------------------------------- |
| `addPitchBends`         | function | Each note's bend at every frame, in contour bins of a third of a semitone                                          |
| `convertNotesToSeconds` | function | Notes timed in seconds rather than the model's frames                                                              |
| `createNotes`           | function | The readings turned into notes, with Basic Pitch's thresholds, inferred onsets, frequency range and melodia trick  |
| `MODEL_URL`             | const    | The shipped model file, Basic Pitch's ONNX export                                                                  |
| `readModel`             | function | The model's frame, onset and contour readings over a recording, a window at a time, each output disposed once read |
| `writeMidi`             | function | Notes as a MIDI file's bytes, each bend written as its share of the bend's range                                   |

## <a name="license">⚖️ License</a>

This project is licensed under the [Apache-2.0 license](https://github.com/Esposter/Esposter/blob/main/LICENSE). It is derived from [basic-pitch-ts](https://github.com/spotify/basic-pitch-ts), Copyright 2022 Spotify AB. It ships the Basic Pitch model unmodified. basic-pitch-ts and the model are both licensed under the Apache-2.0 license. See `NOTICE`.

[badge-license]: https://img.shields.io/github/license/Esposter/Esposter.svg?color=blue
[url-license]: https://github.com/Esposter/Esposter/blob/main/LICENSE
[badge-npm-version]: https://img.shields.io/npm/v/pitch-transcription/latest?color=brightgreen
[url-npm]: https://www.npmjs.com/package/pitch-transcription/v/latest
[badge-npm-unpacked-size]: https://img.shields.io/npm/unpacked-size/pitch-transcription/latest?label=npm
[badge-npm-downloads]: https://img.shields.io/npm/dm/pitch-transcription.svg
