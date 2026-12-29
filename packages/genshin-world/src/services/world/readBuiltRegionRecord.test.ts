// @vitest-environment happy-dom
import { RegionId } from "#src/models/shared/RegionId";
import { BuiltRegionRecordName } from "#src/models/world/BuiltRegionRecordName";
import { getGameDataRecord } from "#src/services/data/getGameDataRecord";
import { readBuiltRegionRecord } from "#src/services/world/readBuiltRegionRecord";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { getHostedAssetUrl } from "hosted-assets";
import { describe, expect, test, vi } from "vitest";

// A worker that answers whatever it is sent with an event of the test's, and keeps what it was sent
class AnsweringWorker extends EventTarget implements Worker {
  isTerminated = false;
  readonly messages: unknown[] = [];
  onerror = null;
  onmessage = null;
  onmessageerror = null;
  readonly #answer: Event;

  constructor(answer: Event) {
    super();
    this.#answer = answer;
  }

  postMessage(message: unknown): void {
    this.messages.push(message);
    this.dispatchEvent(this.#answer);
  }

  terminate(): void {
    this.isTerminated = true;
  }
}

describe(readBuiltRegionRecord, () => {
  const GAME_DATA_BASE_URL = "https://a.b";
  const url = getHostedAssetUrl(GAME_DATA_BASE_URL, getGameDataRecord("regions/snezhnaya/lofts"));

  test("hands over what its worker built of the region's record, and ends the worker", async () => {
    expect.hasAssertions();

    const worker = new AnsweringWorker(new MessageEvent("message", { data: [] }));
    const placedLofts = await readBuiltRegionRecord(
      () => worker,
      GAME_DATA_BASE_URL,
      RegionId.Snezhnaya,
      BuiltRegionRecordName.Lofts,
    );

    expect(placedLofts).toStrictEqual([]);
    expect(worker.messages).toStrictEqual([{ name: BuiltRegionRecordName.Lofts, url }]);
    expect(worker.isTerminated).toBe(true);
  });

  test("fails with its worker's own error, and ends the worker", async () => {
    expect.hasAssertions();

    const worker = new AnsweringWorker(new ErrorEvent("error", { message: "a" }));

    await expect(
      readBuiltRegionRecord(() => worker, GAME_DATA_BASE_URL, RegionId.Snezhnaya, BuiltRegionRecordName.Lofts),
    ).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: ${new InvalidOperationError(Operation.Read, url, "a").message}]`,
    );
    expect(worker.isTerminated).toBe(true);
  });

  test("starts no worker for a region with no such record of its own", async () => {
    expect.hasAssertions();

    const createRegionRecordWorker = vi.fn<() => Worker>();
    const placedLofts = await readBuiltRegionRecord(
      createRegionRecordWorker,
      GAME_DATA_BASE_URL,
      "",
      BuiltRegionRecordName.Lofts,
    );

    expect(placedLofts).toBeUndefined();
    expect(createRegionRecordWorker).not.toHaveBeenCalled();
  });
});
