import type { GadgetRow } from "#src/models/gadget/GadgetRow";

import { GadgetKind } from "#src/models/gadget/GadgetKind";
import { describe } from "vitest";

// A detector gadget that is equipable, never used and names no city, with the fields a suite overrides
export const createGadgetRow = (overrides: Partial<GadgetRow> = {}): GadgetRow => ({
  cooldownGroup: 1,
  cooldownOnFailSeconds: 0,
  cooldownSeconds: 30,
  gatherItemId: 0,
  id: 220003,
  isEquipable: true,
  kind: GadgetKind.Detector,
  maxCountByPlayer: 0,
  maxCountInScene: 0,
  maxPoints: 0,
  region: "",
  ...overrides,
});

describe.todo("createGadgetRow");
