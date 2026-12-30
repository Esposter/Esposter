// One frame's piece of the work an arriving region brings, given when its share of the frame ends. It returns whether
// It has more to do, which the next frame carries on with
export type ArrivalWork = (deadline: number) => boolean;
