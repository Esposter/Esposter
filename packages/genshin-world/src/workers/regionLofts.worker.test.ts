import type { LoftsRecord } from "#src/models/world/LoftsRecord";
import type { PlacedLofts } from "#src/models/world/PlacedLofts";

import { readGameDataObject } from "#src/services/data/readGameDataObject";
import { SOURCE_CONDITION } from "@esposter/configuration/constants";
import { isAbsolute, resolve } from "node:path";
import { scan } from "rolldown/experimental";
import { afterEach, assert, beforeEach, describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/data/readGameDataObject"));

describe("regionLoftsWorker", () => {
  const URL = "a";
  const postMessage = vi.fn<(message: PlacedLofts[], options: StructuredSerializeOptions) => void>();
  const reportError = vi.fn<(error: Error) => void>();
  // The worker sets its message handler as `self.onmessage`, read off the stubbed global the test gives it
  const worker: {
    onmessage?: (event: MessageEvent<string>) => Promise<void>;
    postMessage: typeof postMessage;
    reportError: typeof reportError;
  } = { postMessage, reportError };
  const receive = async (): Promise<void> => {
    assert.exists(worker.onmessage);
    await worker.onmessage(new MessageEvent("message", { data: URL }));
  };

  beforeEach(async () => {
    vi.stubGlobal("self", worker);
    await import("#src/workers/regionLofts.worker");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("hands over every array of every part it built, each once", async () => {
    expect.hasAssertions();

    // One part whose two lofts give off different lights, standing at two places
    const loft: LoftsRecord["lofts"][string][number] = {
      color: 0,
      outline: [
        [0, 1],
        [1, 1],
        [1, 0],
      ],
      rings: [[0, 0, 0, 1, 1]],
      rotation: [0, 0, 0, 1],
    };
    const placement: LoftsRecord["placements"][number] = {
      mesh: "a",
      position: [0, 0, 0],
      rotation: [0, 0, 0, 1],
      scale: [1, 1, 1],
    };
    const record: LoftsRecord = {
      lofts: { a: [loft, { ...loft, glow: [1, 1, 1] }] },
      placements: [placement, placement],
    };
    vi.mocked(readGameDataObject).mockResolvedValueOnce(record);
    await receive();
    const [placedLofts = [], { transfer = [] } = {}] = postMessage.mock.lastCall ?? [];
    const buffers = placedLofts.flatMap(
      ({ matrices, surface: { colors, faceIndices, glows, indices, normals, positions } }) =>
        [matrices, colors, faceIndices, indices, normals, positions, ...(glows ? [glows] : [])].map(
          ({ buffer }) => buffer,
        ),
    );

    expect(readGameDataObject).toHaveBeenCalledExactlyOnceWith(URL);
    expect(placedLofts).toHaveLength(2);
    expect(new Set(transfer)).toStrictEqual(new Set(buffers));
    expect(transfer).toHaveLength(buffers.length);
  });

  test("raises a record that fails its check as its own error", async () => {
    expect.hasAssertions();

    vi.mocked(readGameDataObject).mockResolvedValueOnce({});
    await receive();

    expect(postMessage).not.toHaveBeenCalled();
    expect(reportError).toHaveBeenCalledTimes(1);
  });

  test("reaches the engine through its generators alone", async () => {
    expect.hasAssertions();

    const moduleIds: string[] = [];
    await scan({
      // Every bare specifier but the engine's is left as its name, so the names in the graph are the packages it loads
      external: (id, _importer, isResolved) =>
        !isResolved && !isAbsolute(id) && /^[\w@]/u.test(id) && !id.startsWith("genshin-engine"),
      input: resolve(import.meta.dirname, "regionLofts.worker.ts"),
      plugins: [
        {
          buildEnd() {
            moduleIds.push(...this.getModuleIds());
          },
          name: "module-ids",
        },
      ],
      resolve: { conditionNames: [SOURCE_CONDITION, "import", "default"] },
    });

    expect(moduleIds.filter((id) => !isAbsolute(id)).toSorted()).toStrictEqual([
      "@esposter/shared",
      "hosted-assets",
      "three",
      "zod",
    ]);
  });
});
