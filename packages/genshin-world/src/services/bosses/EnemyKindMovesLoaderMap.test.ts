import { EnemyKindMovesLoaderMap } from "#src/generated/enemyKindMovesLoaderMap/EnemyKindMovesLoaderMap";
import { describe, expect, test } from "vitest";

describe("enemyKindMovesLoaderMap", () => {
  const ENEMY_KIND_SUFFIX = "_ENEMY_KIND";
  const MOVES_SUFFIX = "_MOVES";

  test("holds every boss moves module under the enemy kind it declares, loading that module's own moves", async () => {
    expect.hasAssertions();

    const bossModules = Object.values(
      import.meta.glob<Record<string, unknown>>(["/src/services/bosses/*.ts", "!/src/services/bosses/*.test.ts"], {
        eager: true,
      }),
    );
    const declaredMoves = bossModules.flatMap((bossModule) => {
      const kindName = Object.keys(bossModule).find((name) => name.endsWith(ENEMY_KIND_SUFFIX));
      const movesName = Object.keys(bossModule).find((name) => name.endsWith(MOVES_SUFFIX));
      return kindName && movesName ? [{ kind: bossModule[kindName], moves: bossModule[movesName] }] : [];
    });

    expect(Object.keys(EnemyKindMovesLoaderMap)).toHaveLength(declaredMoves.length);

    await Promise.all(
      Object.entries(EnemyKindMovesLoaderMap).map(async ([kind, loadMoves]) => {
        await expect(loadMoves?.()).resolves.toBe(
          declaredMoves.find((declared) => String(declared.kind) === kind)?.moves,
        );
      }),
    );
  });
});
