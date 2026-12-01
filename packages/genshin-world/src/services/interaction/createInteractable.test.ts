import type { Interactable } from "#src/models/interaction/Interactable";

import { InteractionKind } from "genshin-interface";
import { describe } from "vitest";

export const createInteractable = (
  id: string,
  x = 0,
  kind: InteractionKind = InteractionKind.PickUp,
): Interactable => ({ id, kind, name: "", position: { x, y: 0, z: 0 } });

describe.todo("createInteractable");
