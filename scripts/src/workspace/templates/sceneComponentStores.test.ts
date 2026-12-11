import { readTrackedFiles } from "#src/services/sweeps/ledgerCoverage/readTrackedFiles";
import { TREE_READ_TIMEOUT_MS } from "#src/workspace/constants.test";
import { readRepositoryFile } from "#src/workspace/readRepositoryFile.test";
import { describe, expect, test } from "vitest";

describe("sceneComponentStores", () => {
  // A scene component, one that draws into the scene, takes what it draws from as props, so it mounts under a bare
  // Canvas in a test, and the one value that changes under it is derived once in a store and handed down. The session
  // Root is where the world's stores are read, and it also imports the scene package
  const WORLD_COMPONENT_PATH_REGEX = /^packages\/genshin-world\/src\/components\/.*\.vue$/u;
  const SCENE_PACKAGE_IMPORT_REGEX = /from "vue-threejs-headless"/u;
  const SESSION_ROOT_PATH = "packages/genshin-world/src/components/World/Session/Index.vue";
  const STORE_CALL_REGEX = /\buse[A-Z]\w*Store\(/gu;

  // Every `<line> → <call>` where a source reads a store
  const findStoreCalls = (text: string): string[] =>
    Array.from(
      text.matchAll(STORE_CALL_REGEX),
      (match) => `${text.slice(0, match.index).split("\n").length} → ${match[0]}`,
    );

  test.each([
    ["a store read in setup", "const worldGroundStore = useWorldGroundStore();", "1 → useWorldGroundStore("],
    ["a store read after other lines", "const a = 1;\nconst { x } = useWorldPartyStore();", "2 → useWorldPartyStore("],
  ])("flags %s", (_label, text, violation) => {
    expect.hasAssertions();

    expect(findStoreCalls(text)).toStrictEqual([violation]);
  });

  test.each([
    ["a component with props only", "const { getGroundHeight } = defineProps<Props>();"],
    ["a composable that is not a store", "const { own } = useSceneOwned();"],
  ])("passes %s", (_label, text) => {
    expect.hasAssertions();

    expect(findStoreCalls(text)).toStrictEqual([]);
  });

  test("no scene component reads a store", { timeout: TREE_READ_TIMEOUT_MS }, () => {
    expect.hasAssertions();

    expect(
      readTrackedFiles()
        .filter((path) => WORLD_COMPONENT_PATH_REGEX.test(path) && path !== SESSION_ROOT_PATH)
        .filter((path) => SCENE_PACKAGE_IMPORT_REGEX.test(readRepositoryFile(path)))
        .flatMap((path) => findStoreCalls(readRepositoryFile(path)).map((violation) => `${path}:${violation}`)),
    ).toStrictEqual([]);
  });
});
