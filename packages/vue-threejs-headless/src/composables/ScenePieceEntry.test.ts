import type { Component } from "vue";

import { describe } from "vitest";

// A piece a composable host mounts under its canvas: a component and the props it is mounted with. The key keeps a piece
// mounted while a list that changes still holds it, so a removed piece is the only one that unmounts
export interface ScenePieceEntry {
  component: Component;
  key: string;
  props: Record<string, unknown>;
}

describe.todo("scenePieceEntry");
