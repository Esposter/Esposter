// A note in seconds: when it starts, how long it lasts, its MIDI pitch and its amplitude from 0 to 1
export interface NoteEventTime {
  amplitude: number;
  durationSeconds: number;
  pitchMidi: number;
  startTimeSeconds: number;
}
