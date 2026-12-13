import type { Renderer } from "three/webgpu";

import { createInstanceMatrixBuffer } from "#src/culling/createInstanceMatrixBuffer";
import { writeInstanceMatrices } from "#src/culling/writeInstanceMatrices";
import { createPlantCulling } from "#src/vegetation/createPlantCulling";
import { Matrix4, Vector3 } from "three";
import { uniform } from "three/tsl";
import { describe, expect, test, vi } from "vitest";

describe(createPlantCulling, () => {
  test("reuses the indirect draw only while its view, placements and renderer stay the same", () => {
    expect.hasAssertions();

    const compute = vi.fn<Renderer["compute"]>();
    const renderer = { compute } as unknown as Renderer;
    const attribute = createInstanceMatrixBuffer([new Matrix4()]);
    const clipFromModel = uniform(new Matrix4());
    const eye = uniform(new Vector3());
    const pass = createPlantCulling({
      attribute,
      bounds: { bottom: 0, halfWidth: 1, height: 1 },
      clipFromModel,
      drawDistance: 1,
      eye,
      indexCount: 3,
    });

    pass.cull(renderer);
    pass.cull(renderer);

    expect(compute).toHaveBeenCalledTimes(2);

    eye.value.x = 1;
    pass.cull(renderer);
    clipFromModel.value.makeScale(2, 1, 1);
    pass.cull(renderer);
    writeInstanceMatrices(attribute, [new Matrix4().makeTranslation(1, 0, 0)]);
    pass.cull(renderer);
    pass.cull(renderer);
    pass.cull({ compute } as unknown as Renderer);

    expect(compute).toHaveBeenCalledTimes(10);

    pass.dispose();
    attribute.dispose();
  });
});
