import type { ResidentSpot } from "#src/models/world/ResidentSpot";

import { describe } from "vitest";

// The day and the night spot a resident's suites place the resident at
export const DAY_SPOT: ResidentSpot = { position: { x: 1, z: 2 }, rotation: 0 };
export const NIGHT_SPOT: ResidentSpot = { position: { x: 3, z: 4 }, rotation: 1 };

describe.todo("constants");
