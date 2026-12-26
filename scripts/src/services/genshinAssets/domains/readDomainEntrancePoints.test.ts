import { readDomainEntrancePoints } from "#src/services/genshinAssets/domains/readDomainEntrancePoints";
import { readScenePointsOfKind } from "#src/services/genshinAssets/world/readScenePointsOfKind";
import { describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/genshinAssets/world/readScenePointsOfKind"), () => ({
  readScenePointsOfKind: vi.fn<typeof readScenePointsOfKind>(),
}));

describe(readDomainEntrancePoints, () => {
  test("a scene whose entrance points hold no transport position is refused rather than read as no entrances", async () => {
    expect.hasAssertions();

    vi.mocked(readScenePointsOfKind).mockResolvedValueOnce([["7", { $type: "Point", renamedPosition: { x: 1 } }]]);

    await expect(readDomainEntrancePoints()).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: BinOutput/Scene/Point/scene3_point.json, has no point holding tranPos]`,
    );
  });

  test("a scene whose entrance points hold a transport position that is not an object is refused rather than read as no entrances", async () => {
    expect.hasAssertions();

    vi.mocked(readScenePointsOfKind).mockResolvedValueOnce([["7", { $type: "Point", tranPos: 1 }]]);

    await expect(readDomainEntrancePoints()).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: BinOutput/Scene/Point/scene3_point.json, has no point holding tranPos]`,
    );
  });

  test("a scene whose entrance points hold no place of their own is refused rather than read as no entrances", async () => {
    expect.hasAssertions();

    vi.mocked(readScenePointsOfKind).mockResolvedValueOnce([["7", { $type: "Point", areaId: 1, tranPos: { x: 1 } }]]);

    await expect(readDomainEntrancePoints()).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: BinOutput/Scene/Point/scene3_point.json, has no point holding pos]`,
    );
  });

  test("a scene whose entrance points hold no area is refused rather than filing every entrance under none", async () => {
    expect.hasAssertions();

    vi.mocked(readScenePointsOfKind).mockResolvedValueOnce([
      ["7", { $type: "Point", pos: { x: 1 }, tranPos: { x: 1 } }],
    ]);

    await expect(readDomainEntrancePoints()).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: BinOutput/Scene/Point/scene3_point.json, has no point holding areaId]`,
    );
  });
});
