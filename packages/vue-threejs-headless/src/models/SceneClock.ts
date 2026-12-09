// The time a frame callback reads, in seconds: since the previous frame, and since the first one
export interface SceneClock {
  delta: number;
  elapsed: number;
}
