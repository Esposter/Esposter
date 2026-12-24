import type { ParityPageOptions } from "#src/models/genshinParity/shared/ParityPageOptions";

export interface ShootOptions extends ParityPageOptions {
  // The still's name on disk, its screen when none is given, so two references of one screen are kept apart
  name?: string;
  // The pixel the page's pointer rests at before a still is shot, so the piece under it is drawn lit
  pointer?: [number, number] | undefined;
  // The moments to hold the motion at and shoot, in milliseconds; none shoots the fixture's first state
  timesMs?: number[];
}
