import { CATALOGUE_HEADING, SETTLED_HEADING } from "#src/services/sweeps/skillDocs/constants";

// The run of words that reads as a copy rather than a phrase two writers reach for: a rule stated in one skill and
// Restated in another shares whole sentences, while the pointer both write ("see the formatting skill") is shorter
export const SHINGLE_SIZE = 20;
// The run of words that reads as a path rather than prose: three segments of one tracked path in a row
// (`docs resource sheet`) are a citation, where two (`the docs`) are what any sentence about the repo says
export const PATH_SHINGLE_SIZE = 3;
// The two headings whose lines the convention already decides the shape of, so a run inside one is readable
// Where a run in ordinary prose is a candidate a pass has to judge
export const POINTER_HEADINGS: ReadonlySet<string> = new Set([CATALOGUE_HEADING, SETTLED_HEADING]);
// Two odd 32-bit bases, one per lane. A window of words is a polynomial of its word ids in each base, modulo 2^32 as
// Math.imul wraps it, so the next window is one subtraction, one multiplication and one addition from the last.
export const FIRST_BASE = 0x9e3779b1;
export const SECOND_BASE = 0x85ebca6b;
export const STEM_SIZE = SHINGLE_SIZE - 1;
export const LANE_SHIFT = 2 ** 21;
