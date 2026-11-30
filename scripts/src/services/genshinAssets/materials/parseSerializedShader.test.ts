import { alignBytes } from "#src/services/genshinAssets/materials/alignBytes.test";
import { createInt32 } from "#src/services/genshinAssets/materials/createInt32.test";
import { createString } from "#src/services/genshinAssets/materials/createString.test";
import { parseSerializedShader } from "#src/services/genshinAssets/materials/parseSerializedShader";
import { describe, expect, test } from "vitest";

// The fixture is written in the layout the parser reads, from synthetic values only, so no game bytes are in the repo
const uint32 = (value: number): Buffer => {
  const bytes = Buffer.alloc(4);
  bytes.writeUInt32LE(value);
  return bytes;
};
const list = (items: Buffer[]): Buffer => Buffer.concat([createInt32(items.length), ...items]);
const uint32List = (values: number[]): Buffer => list(values.map((value) => uint32(value)));
const uint16List = (values: number[]): Buffer => {
  const body = Buffer.alloc(values.length * 2);
  for (const [index, value] of values.entries()) body.writeUInt16LE(value, index * 2);
  return alignBytes(Buffer.concat([createInt32(values.length), body]));
};
const uint8List = (bytes: Buffer): Buffer => alignBytes(Buffer.concat([createInt32(bytes.length), bytes]));
// A program's container is its magic and some bytes of the game's own.
// A blob chunk is its entry count, then each entry's offset and length, then each program's header and container.
const payload = (text: string): Buffer => Buffer.concat([Buffer.from("DXBC"), Buffer.from(text)]);
const blobChunk = (programs: { code: Buffer; gpuProgramType: number }[]): Buffer => {
  const bodies = programs.map(({ code, gpuProgramType }) =>
    Buffer.concat([
      createInt32(201_806_140),
      createInt32(gpuProgramType),
      Buffer.alloc(12),
      Buffer.alloc(4),
      list([]),
      list([]),
      uint8List(code),
    ]),
  );
  let offset = 4 + programs.length * 8;
  const entries = bodies.map((body) => {
    const entry = Buffer.concat([createInt32(offset), createInt32(body.length)]);
    offset += body.length;
    return entry;
  });
  return Buffer.concat([createInt32(programs.length), ...entries, ...bodies]);
};

describe(parseSerializedShader, () => {
  // A render state is its name and then 708 bytes of zeroes: every float value is a zero float with an empty name, and
  // Every other name is empty
  const RENDER_STATE_BYTES = 712;
  const EMPTY_PARAMETER_LISTS_BYTES = 32;
  const TRAILER_BYTES = 24;
  const subProgram = (blobIndex: number, gpuProgramType: number, keywordIndices: number[]): Buffer =>
    Buffer.concat([
      uint32(blobIndex),
      Buffer.alloc(4),
      Buffer.alloc(16),
      createInt32(0),
      createInt32(0),
      uint32(0),
      uint16List(keywordIndices),
      uint16List([]),
      Buffer.from([0, gpuProgramType, 0, 0]),
      Buffer.alloc(EMPTY_PARAMETER_LISTS_BYTES),
      createInt32(0),
      Buffer.alloc(TRAILER_BYTES),
    ]);
  // A pass's trailer is one zero word or two, as the game writes it, and two is the usual one
  const pass = (
    name: string,
    keywords: [string, number][],
    stages: { fragment: Buffer[]; geometry: Buffer[]; vertex: Buffer[] },
    trailerWords: 1 | 2 = 2,
  ): Buffer =>
    Buffer.concat([
      list(keywords.map(([keyword, index]) => Buffer.concat([createString(keyword), createInt32(index)]))),
      createInt32(0),
      createString(name),
      Buffer.alloc(RENDER_STATE_BYTES - 4),
      uint32(0),
      list(stages.vertex),
      list(stages.fragment),
      list(stages.geometry),
      list([]),
      list([]),
      list([]),
      Buffer.alloc(4),
      createString(""),
      createString(""),
      createString(""),
      list([]),
      ...Array.from({ length: trailerWords }, () => createInt32(0)),
    ]);

  test("reads a pass whose trailer is one word, so the next pass starts right after it", () => {
    expect.hasAssertions();

    const blob = blobChunk([{ code: payload("vertex-a"), gpuProgramType: 16 }]);
    const stages = { fragment: [], geometry: [], vertex: [subProgram(0, 16, [1])] };
    const shader = Buffer.concat([
      createString(""),
      list([]),
      list([
        Buffer.concat([
          list([
            pass(
              "DEFERRED",
              [
                ["$Globals", 0],
                ["DEFERRED_ON", 1],
              ],
              stages,
              1,
            ),
            pass(
              "FORWARD",
              [
                ["$Globals", 0],
                ["FORWARD_ON", 1],
              ],
              stages,
              2,
            ),
          ]),
          list([]),
          createInt32(0),
        ]),
      ]),
      createString("miHoYo/Test"),
      createString(""),
      createString(""),
      list([]),
      Buffer.alloc(4),
      uint32List([4, 23]),
      uint32List([0, blob.length]),
      uint32List([blob.length, 0]),
      uint32List([blob.length, 0]),
      uint8List(blob),
    ]);

    const passes = parseSerializedShader(shader).subShaders[0]?.passes ?? [];

    expect(passes.map(({ name }) => name)).toStrictEqual(["DEFERRED", "FORWARD"]);
  });

  test("reads a subshader's last pass whose trailer is one word, since the name after a zero LOD is not a second trailer word", () => {
    expect.hasAssertions();

    const blob = blobChunk([{ code: payload("vertex-a"), gpuProgramType: 16 }]);
    const stages = { fragment: [], geometry: [], vertex: [subProgram(0, 16, [1])] };
    const shader = Buffer.concat([
      createString(""),
      list([]),
      list([
        Buffer.concat([
          list([
            pass(
              "DEFERRED",
              [
                ["$Globals", 0],
                ["DEFERRED_ON", 1],
              ],
              stages,
              1,
            ),
          ]),
          list([]),
          createInt32(0),
        ]),
      ]),
      createString("miHoYo/Test"),
      createString(""),
      createString(""),
      list([]),
      Buffer.alloc(4),
      uint32List([4, 23]),
      uint32List([0, blob.length]),
      uint32List([blob.length, 0]),
      uint32List([blob.length, 0]),
      uint8List(blob),
    ]);
    const subShaders = parseSerializedShader(shader).subShaders;

    expect(subShaders.map(({ passes }) => passes.map(({ name }) => name))).toStrictEqual([["DEFERRED"]]);
  });

  test("reads each pass's keyword names and resolves each stage's program code from its platform's blob chunk", () => {
    expect.hasAssertions();

    const d3d11 = blobChunk([
      { code: payload("vertex-a"), gpuProgramType: 16 },
      { code: payload("fragment-b"), gpuProgramType: 18 },
      { code: Buffer.alloc(0), gpuProgramType: 16 },
    ]);
    const ps5 = blobChunk([{ code: payload("geometry-c"), gpuProgramType: 26 }]);
    const blob = Buffer.concat([d3d11, ps5]);
    const shader = Buffer.concat([
      createString(""),
      list([]),
      list([
        Buffer.concat([
          list([
            pass(
              "BODY",
              [
                ["$Globals", 0],
                ["BACK_FACE_ON", 1],
                ["TOON_LIGHTMAP_ON", 2],
              ],
              {
                fragment: [subProgram(1, 18, [1, 2])],
                geometry: [subProgram(0, 26, [])],
                vertex: [subProgram(0, 16, [1]), subProgram(2, 16, [])],
              },
            ),
          ]),
          list([]),
          createInt32(0),
        ]),
      ]),
      createString("miHoYo/Test"),
      createString(""),
      createString(""),
      list([]),
      Buffer.alloc(4),
      uint32List([4, 23]),
      uint32List([0, d3d11.length]),
      uint32List([d3d11.length, ps5.length]),
      uint32List([d3d11.length, ps5.length]),
      uint8List(blob),
    ]);

    // Every render state value of the fixture is a zero with no driving name
    const zeroValue = { name: "", value: 0 };

    expect(parseSerializedShader(shader)).toStrictEqual({
      name: "miHoYo/Test",
      subShaders: [
        {
          passes: [
            {
              keywordIndexNameMap: new Map([
                [0, "$Globals"],
                [1, "BACK_FACE_ON"],
                [2, "TOON_LIGHTMAP_ON"],
              ]),
              name: "BODY",
              state: {
                blend: { colorMask: zeroValue, destination: zeroValue, operation: zeroValue, source: zeroValue },
                depth: { cull: zeroValue, zTest: zeroValue, zWrite: zeroValue },
              },
              subPrograms: {
                Domain: [],
                Fragment: [
                  {
                    blobIndex: 1,
                    code: payload("fragment-b"),
                    gpuProgramType: 18,
                    keywordIndices: [1, 2],
                    keywords: ["BACK_FACE_ON", "TOON_LIGHTMAP_ON"],
                  },
                ],
                Geometry: [
                  { blobIndex: 0, code: payload("geometry-c"), gpuProgramType: 26, keywordIndices: [], keywords: [] },
                ],
                Hull: [],
                Vertex: [
                  {
                    blobIndex: 0,
                    code: payload("vertex-a"),
                    gpuProgramType: 16,
                    keywordIndices: [1],
                    keywords: ["BACK_FACE_ON"],
                  },
                  { blobIndex: 2, code: Buffer.alloc(0), gpuProgramType: 16, keywordIndices: [], keywords: [] },
                ],
              },
            },
          ],
        },
      ],
    });
  });
});
