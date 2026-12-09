// A note in the model's frames: where it starts, how many frames it lasts, its MIDI pitch and its mean frame reading as
// Its amplitude
export interface NoteEvent {
  amplitude: number;
  durationFrames: number;
  pitchMidi: number;
  startFrame: number;
}
