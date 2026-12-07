import { readSafetensors } from "#src/safetensors/readSafetensors";
import { describe, expect, test } from "vitest";

// A safetensors file is an unsigned little-endian 64-bit length, the JSON header that length counts, then the tensors
const createSafetensors = (header: Record<string, unknown>, data: Uint8Array): Uint8Array => {
  const headerBytes = new TextEncoder().encode(JSON.stringify(header));
  const bytes = new Uint8Array(8 + headerBytes.byteLength + data.byteLength);
  const view = new DataView(bytes.buffer);
  view.setBigUint64(0, BigInt(headerBytes.byteLength), true);
  bytes.set(headerBytes, 8);
  bytes.set(data, 8 + headerBytes.byteLength);
  return bytes;
};

describe(readSafetensors, () => {
  test("reads each tensor's shape and values from the file", () => {
    expect.hasAssertions();

    const bytes = createSafetensors(
      {
        __metadata__: {},
        bias: { data_offsets: [10, 12], dtype: "F16", shape: [1] },
        scale: { data_offsets: [8, 10], dtype: "BF16", shape: [1] },
        weight: { data_offsets: [0, 8], dtype: "F32", shape: [2] },
      },
      new Uint8Array([...new Uint8Array(Float32Array.of(1, -1).buffer), 0x80, 0x3f, 0x00, 0xbc]),
    );

    expect(Object.fromEntries(readSafetensors(bytes))).toStrictEqual({
      bias: { data: Float32Array.of(-1), shape: [1] },
      scale: { data: Float32Array.of(1), shape: [1] },
      weight: { data: Float32Array.of(1, -1), shape: [2] },
    });
  });

  test("refuses a header running past the end of the file", () => {
    expect.hasAssertions();

    const bytes = new Uint8Array(8);
    new DataView(bytes.buffer).setBigUint64(0, 16n, true);

    expect(() => readSafetensors(bytes)).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: readSafetensors, its header runs past the end of the file]`,
    );
  });

  test("refuses tensors that overlap past what the file could hold apart", () => {
    expect.hasAssertions();

    const tensor = { data_offsets: [0, 8], dtype: "F32", shape: [2] };
    const bytes = createSafetensors({ a: tensor, b: tensor, c: tensor }, new Uint8Array(8));

    expect(() => readSafetensors(bytes)).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: readSafetensors, its tensors overlap one another]`,
    );
  });
});
