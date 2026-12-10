import type { ShapeElement } from "vue-block-editor-headless";

import { WHITEBOARD_PROCESS } from "#src/services/whiteboard/constants.test";
import { describe } from "vitest";

// A shape built from the process fixture, with the changes a test makes to it, so each suite names only what differs
export const createProcessShape = (id: string, changes: Partial<ShapeElement> = {}): ShapeElement => ({
  ...WHITEBOARD_PROCESS,
  id,
  ...changes,
});

describe.todo("createProcessShape");
