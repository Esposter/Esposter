import formatterConfiguration from "@esposter/configuration/oxfmt";
import { globSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { format } from "oxfmt";

const BOSS_MODULE_DIRECTORY = "services/bosses";
const GENERATED_DIRECTORY = join("src", "generated", "enemyKindMovesLoaderMap");
const MAP_NAME = "EnemyKindMovesLoaderMap";
const MAP_FILE_NAME = `${MAP_NAME}.ts`;
// The formatter may break a long declaration after its `=`, so the separator is any whitespace
const ENEMY_KIND_EXPORT_REGEX = /^export const (?<name>\w+)_ENEMY_KIND =\s+EnemyKindId\.(?<member>\w+);/mu;
// A module without a declared enemy kind is a helper, not a boss, so it is left out of the map
const readBossModule = (directory: string, file: string) => {
  const text = readFileSync(join(directory, file), "utf8");
  const groups = ENEMY_KIND_EXPORT_REGEX.exec(text)?.groups;
  const member = groups?.member;
  const name = groups?.name;
  return member && name ? { file, member, movesName: `${name}_MOVES` } : undefined;
};
// Writes the map from every boss moves module in `BOSS_MODULE_DIRECTORY`, each keyed by the enemy kind it declares.
// So a new boss is one module with no shared file edited.
// Each entry imports its module on demand, so a boss's moves load only when its camp spawns that kind.
// Called from the build's `build:prepare` hook, the same as the kit map.
// The text goes through the formatter's API before it is written, so the map is canonical for any number of bosses.
export const generateEnemyKindMovesLoaderMap = async (packageDirectory: string): Promise<void> => {
  const bossDirectory = join(packageDirectory, "src", BOSS_MODULE_DIRECTORY);
  const bossModules = globSync("*.ts", { cwd: bossDirectory })
    .map((file) => file.replaceAll("\\", "/"))
    .filter((file) => !file.endsWith(".test.ts"))
    .toSorted()
    .flatMap((file) => {
      const bossModule = readBossModule(bossDirectory, file);
      return bossModule ? [bossModule] : [];
    })
    // Its entries are in the order `sort-objects` holds the map's keys to, which is the enemy kind's member name
    .toSorted((firstBossModule, secondBossModule) => firstBossModule.member.localeCompare(secondBossModule.member));
  const entries = bossModules.map(({ file, member, movesName }) => {
    const modulePath = `#src/${BOSS_MODULE_DIRECTORY}/${file.replace(/\.ts$/u, "")}`;
    return `  [EnemyKindId.${member}]: async () => (await import("${modulePath}")).${movesName},`;
  });
  const text = [
    "/* oxlint-disable selector-ban/no-restricted-syntax -- a lazy-loader contract: each boss kind's moves load as its",
    "   camp spawns, keeping every boss module out of the world's first screen */",
    'import type { BossMove } from "#src/models/bosses/BossMove";',
    "",
    'import { EnemyKindId } from "#src/models/enemy/EnemyKindId";',
    "",
    "// Each boss kind's moves, loaded by the camp that spawns it: a boss's module is a chunk of its own, so the world's",
    "// First screen loads none it does not spawn. A kind with no entry is a common enemy that makes its basic attack",
    `export const ${MAP_NAME}: Partial<Record<EnemyKindId, () => Promise<readonly BossMove[]>>> = {`,
    ...entries,
    "};",
    "",
  ].join("\n");
  const { code } = await format(MAP_FILE_NAME, text, formatterConfiguration);
  // The folder is the generator's alone, so it is cleared first, as the kit map's is
  const generatedDirectory = join(packageDirectory, GENERATED_DIRECTORY);
  rmSync(generatedDirectory, { force: true, recursive: true });
  mkdirSync(generatedDirectory, { recursive: true });
  writeFileSync(join(generatedDirectory, MAP_FILE_NAME), code);
};
