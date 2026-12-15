import type { ParityReference } from "#src/models/genshinParity/shared/ParityReference";

import { FixtureReferenceStatus } from "#src/models/genshinParity/fixtures/FixtureReferenceStatus";
import { COMPONENT_FILE_NAME, FIXTURE_FILE_NAME } from "#src/services/genshinParity/fixtures/constants";
import { listFixtureScreens } from "#src/services/genshinParity/fixtures/listFixtureScreens";
import { DEFAULT_APPROVAL } from "#src/services/genshinParity/reference/constants";
import { createTempDirectory } from "@esposter/shared-node/cache";
import { FIXTURE_IMAGE_NAME } from "genshin-interface/constants";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test } from "vitest";

describe(listFixtureScreens, () => {
  const SCREEN_NAME = "FooScreen";
  const SCREEN_DIRECTORY = join("Foo", "Screen");
  const REFERENCE_ID = "foo-screen";
  // Sorts before REFERENCE_ID, so a region listed first is the first entry a pick by listing order alone would take
  const REGION_REFERENCE_ID = "bar-region";
  const REGION = { height: 0, width: 0, x: 0, y: 0 };
  const REPORTED_MEAN = 2.5;
  const VARIANT = "artifacts";
  let componentsDirectory = "";

  beforeEach(async () => {
    componentsDirectory = await createTempDirectory("fixtures-");
    await mkdir(join(componentsDirectory, SCREEN_DIRECTORY), { recursive: true });
    await writeFile(join(componentsDirectory, SCREEN_DIRECTORY, COMPONENT_FILE_NAME), "");
    await writeFile(
      join(componentsDirectory, SCREEN_DIRECTORY, FIXTURE_FILE_NAME),
      `export const variants = {\n  ${VARIANT}: {},\n};\n`,
    );
    await writeFile(join(componentsDirectory, SCREEN_DIRECTORY, `${FIXTURE_IMAGE_NAME}.png`), "");
  });

  afterEach(async () => {
    await rm(componentsDirectory, { force: true, recursive: true });
  });

  test("should list a screen and each variant, with its image, its reference and that reference's score and bar", async () => {
    expect.hasAssertions();

    const referenceMap = { [REFERENCE_ID]: { screen: SCREEN_NAME, source: "recording.mp4" } } satisfies Record<
      string,
      ParityReference
    >;
    const rows = await listFixtureScreens(componentsDirectory, referenceMap, new Map([[REFERENCE_ID, REPORTED_MEAN]]));

    expect(rows).toStrictEqual([
      {
        bar: DEFAULT_APPROVAL.bar,
        directory: SCREEN_DIRECTORY.replaceAll("\\", "/"),
        imageExists: true,
        lastScore: REPORTED_MEAN,
        name: SCREEN_NAME,
        referenceId: REFERENCE_ID,
        referenceStatus: FixtureReferenceStatus.Entry,
        variant: "",
      },
      {
        bar: null,
        directory: SCREEN_DIRECTORY.replaceAll("\\", "/"),
        imageExists: false,
        lastScore: null,
        name: SCREEN_NAME,
        referenceId: "",
        referenceStatus: FixtureReferenceStatus.None,
        variant: VARIANT,
      },
    ]);
  });

  test("should name a variant's primary reference as its whole-screen one, over a region listed before it", async () => {
    expect.hasAssertions();

    // Built from entries rather than an object literal, since the lint's key sort would list REFERENCE_ID first.
    // That sort would undo the order the entries keep.
    const referenceMap = Object.fromEntries<ParityReference>([
      [REGION_REFERENCE_ID, { region: REGION, screen: SCREEN_NAME, source: "recording.mp4", variant: VARIANT }],
      [REFERENCE_ID, { screen: SCREEN_NAME, source: "recording.mp4", variant: VARIANT }],
    ]);
    const rows = await listFixtureScreens(componentsDirectory, referenceMap, new Map());

    expect(rows.find(({ variant }) => variant === VARIANT)?.referenceId).toBe(REFERENCE_ID);
  });
});
