// What a frame step is told each frame: the seconds since the last frame, and the seconds the world has run
export interface WorldFrameContext {
  delta: number;
  elapsed: number;
}
