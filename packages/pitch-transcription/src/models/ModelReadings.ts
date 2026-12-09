// What the model reads in a recording, a row a frame and a column a pitch: how strongly each note sounds, and how
// Strongly each starts
export interface ModelReadings {
  frames: number[][];
  onsets: number[][];
}
