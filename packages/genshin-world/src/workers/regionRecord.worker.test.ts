import type { BuiltRegionRecords } from "#src/models/world/BuiltRegionRecords";
import type { LoftsRecord } from "#src/models/world/LoftsRecord";

import { BuiltRegionRecordName } from "#src/models/world/BuiltRegionRecordName";
import { readGameDataObject } from "#src/services/data/readGameDataObject";
import { toPlacedLofts } from "#src/services/world/toPlacedLofts";
import { SOURCE_CONDITION } from "@esposter/configuration/constants";
import { LAMP_SHADOW_SIZE } from "genshin-engine/pure";
import { isAbsolute, resolve } from "node:path";
import { scan } from "rolldown/experimental";
import { afterEach, assert, beforeEach, describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/data/readGameDataObject"));

describe("regionRecordWorker", () => {
  const URL = "a";
  const postMessage =
    vi.fn<(message: BuiltRegionRecords[BuiltRegionRecordName], options: StructuredSerializeOptions) => void>();
  const reportError = vi.fn<(error: Error) => void>();
  // The worker sets its message handler as `self.onmessage`, read off the stubbed global the test gives it
  const worker: {
    onmessage?: (event: MessageEvent<unknown>) => Promise<void>;
    postMessage: typeof postMessage;
    reportError: typeof reportError;
  } = { postMessage, reportError };
  const receive = async (name: string): Promise<void> => {
    assert.exists(worker.onmessage);
    await worker.onmessage(new MessageEvent("message", { data: { name, url: URL } }));
  };

  beforeEach(async () => {
    vi.stubGlobal("self", worker);
    await import("#src/workers/regionRecord.worker");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("hands over every array of every part it built in one buffer", async () => {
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
    await receive(BuiltRegionRecordName.Lofts);
    const [placedLofts, { transfer = [] } = {}] = postMessage.mock.lastCall ?? [];
    assert(Array.isArray(placedLofts));
    const [firstLofts] = placedLofts;
    assert(firstLofts && "matrices" in firstLofts);

    expect(readGameDataObject).toHaveBeenCalledExactlyOnceWith(URL);
    expect(placedLofts).toStrictEqual(toPlacedLofts(record));
    expect(transfer).toStrictEqual([firstLofts.matrices.buffer]);
  });

  test("hands over a ground's cuts as one grid", async () => {
    expect.hasAssertions();

    vi.mocked(readGameDataObject).mockResolvedValueOnce({ runs: [{ column: 1, depths: [2], row: 3 }], spacing: 4 });
    await receive(BuiltRegionRecordName.GroundCuts);
    const depths = new Uint16Array([20]);

    expect(postMessage).toHaveBeenCalledExactlyOnceWith(
      { column: 1, columnCount: 1, depths, row: 3, spacing: 4 },
      { transfer: [depths.buffer] },
    );
  });

  test("hands over a lamp's shadow as the bytes its text holds", async () => {
    expect.hasAssertions();

    const depths = new Uint8Array(LAMP_SHADOW_SIZE ** 2);
    depths.set([1, 2]);
    const cone = { direction: [0, -1, 0], innerCosine: 1, outerCosine: 0 };
    const lamp = { color: [1, 1, 1], position: [0, 0, 0], reach: 1, shine: 0, softness: 0, wrap: 0 };
    vi.mocked(readGameDataObject).mockResolvedValueOnce({
      lamps: [{ ...lamp, cone: { ...cone, shadow: { depths: depths.toBase64(), strength: 1 } } }],
    });
    await receive(BuiltRegionRecordName.Lamps);

    expect(postMessage).toHaveBeenCalledExactlyOnceWith(
      [{ ...lamp, cone: { ...cone, shadow: { depths, strength: 1 } } }],
      { transfer: [depths.buffer] },
    );
  });

  test.each(["unknown", "toString"])("rejects an unsupported record name before fetching it (%s)", async (name) => {
    expect.hasAssertions();

    await receive(name);

    expect(readGameDataObject).not.toHaveBeenCalled();
    expect(postMessage).not.toHaveBeenCalled();
    expect(reportError).toHaveBeenCalledTimes(1);
  });

  test("raises a record that fails its check as its own error", async () => {
    expect.hasAssertions();

    vi.mocked(readGameDataObject).mockResolvedValueOnce({});
    await receive(BuiltRegionRecordName.Lofts);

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
      input: resolve(import.meta.dirname, "regionRecord.worker.ts"),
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
