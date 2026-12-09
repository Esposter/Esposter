import type { Component } from "vue";

import { describe } from "vitest";
import { defineComponent } from "vue";

// A renderless scene piece: its setup runs the composable under test, and its render returns nothing, so no element
export const createScenePiece = (setup: () => void): Component => defineComponent({ render: () => null, setup });

describe.todo("createScenePiece");
