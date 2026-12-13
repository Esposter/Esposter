import { createInstanceMatrixBuffer } from "#src/culling/createInstanceMatrixBuffer";
import { writeInstanceMatrices } from "#src/culling/writeInstanceMatrices";
import { Matrix4 } from "three";
import { describe, expect, test } from "vitest";

describe(writeInstanceMatrices, () => {
  test("a write replaces each instance's matrix in the same buffer and marks the buffer for upload", () => {
    expect.hasAssertions();

    const attribute = createInstanceMatrixBuffer([new Matrix4()]);
    const { version } = attribute;

    writeInstanceMatrices(attribute, [new Matrix4().makeTranslation(1, 2, 3)]);

    expect(attribute.array).toStrictEqual(new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 2, 3, 1]));
    expect(attribute.version).toBeGreaterThan(version);
  });
});
