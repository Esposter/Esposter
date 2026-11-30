import type { ChestPlace } from "#src/models/chest/ChestPlace";
import type { CooldownGroupReadyAtMap } from "#src/models/gadget/CooldownGroupReadyAtMap";

import { ChestKind } from "#src/models/chest/ChestKind";
import { describe } from "vitest";

const EPOCH = Temporal.Instant.fromEpochMilliseconds(0);
const chest = (id: string, x: number, z: number): ChestPlace => ({ id, kind: ChestKind.Common, position: { x, z } });

// The chests of the region a compass's city joins, one of them opened already
export const INSIDE_CHEST = chest("inside", 10, 10);
export const FARTHER_CHEST = chest("farther", 50, 50);
export const OPENED_CHEST = chest("opened", 1, 1);
export const CHEST_PLACES = [INSIDE_CHEST, FARTHER_CHEST, OPENED_CHEST];
export const PLAYER_POSITION = { x: 0, z: 0 };
// The cooldown group a gadget row of the suites starts, ready again thirty seconds after the epoch
export const READY_AT_MAP: CooldownGroupReadyAtMap = new Map([[1, EPOCH.add({ seconds: 30 })]]);

describe.todo("constants");
