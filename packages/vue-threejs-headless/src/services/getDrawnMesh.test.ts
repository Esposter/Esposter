import type { FakeRenderer } from "#src/services/createFakeRenderer.test";

import { Mesh } from "three/webgpu";
import { assert, describe } from "vitest";

// The mesh a scene host drew in its first frame. A test keeps the handle it reads back after a change of props, since
// The piece under test changes that mesh in place
export const getDrawnMesh = (renderer: FakeRenderer): Mesh => {
  const [call] = renderer.render.mock.calls;
  assert.exists(call);
  const [scene] = call;
  const mesh = scene.getObjectByProperty("type", "Mesh");
  assert.instanceOf(mesh, Mesh);

  return mesh;
};

describe.todo("getDrawnMesh");
