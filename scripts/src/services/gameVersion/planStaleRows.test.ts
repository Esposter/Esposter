import { createStamp } from "#src/services/gameVersion/createStamp.test";
import { planStaleRows } from "#src/services/gameVersion/planStaleRows";
import { readStaleRows } from "#src/services/gameVersion/readStaleRows";
import { PROVENANCE_NAME } from "#src/services/provenance/constants";
import { getSidecarPath } from "#src/services/provenance/getSidecarPath";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { createTempDirectorySync } from "@esposter/shared-node/cache";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test } from "vitest";

describe(planStaleRows, () => {
  const INSTALL_VERSION = "7.1.0";
  const OLD_VERSION = "7.0.0";
  let directory: string;

  beforeEach(() => {
    directory = createTempDirectorySync(TEST_FILENAME);
  });

  afterEach(() => {
    rmSync(directory, { force: true, recursive: true });
  });

  test("a command that stamped many outputs is planned once", async () => {
    expect.hasAssertions();

    for (const file of [`${TEST_FILENAME}.bin`, `${TEST_FILENAME}.json`, `${TEST_FILENAME}.tsv`])
      writeFileSync(getSidecarPath(join(directory, file)), JSON.stringify(createStamp("map", OLD_VERSION)));

    const rows = await readStaleRows(INSTALL_VERSION, [directory], []);

    expect(planStaleRows(rows)).toStrictEqual([{ commands: ["map"], heading: "Map" }]);
  });

  test("an extraction is planned before the fit that reads it", async () => {
    expect.hasAssertions();

    const extractedDirectory = join(directory, TEST_FILENAME);
    const worldDirectory = join(directory, "b");
    mkdirSync(join(extractedDirectory, TEST_FILENAME), { recursive: true });
    mkdirSync(worldDirectory);
    writeFileSync(
      join(extractedDirectory, TEST_FILENAME, PROVENANCE_NAME),
      JSON.stringify(createStamp(`extract ${TEST_FILENAME}`, OLD_VERSION)),
    );
    writeFileSync(
      getSidecarPath(join(worldDirectory, `${TEST_FILENAME}.json`)),
      JSON.stringify(createStamp(`record ${TEST_FILENAME}.json`, OLD_VERSION)),
    );

    const rows = await readStaleRows(INSTALL_VERSION, [worldDirectory, extractedDirectory], []);

    expect(planStaleRows(rows)).toStrictEqual([
      { commands: [`extract ${TEST_FILENAME}`], heading: "Extractions" },
      { commands: [`record ${TEST_FILENAME}.json`], heading: "Fits" },
    ]);
  });

  test("the map and the city areas are planned before the extraction that reads them, and the extraction before the export made from it", async () => {
    expect.hasAssertions();

    const commands = [`avatar ${TEST_FILENAME}`, "city-areas", `extract ${TEST_FILENAME}`, "map"];
    for (const [index, command] of commands.entries())
      writeFileSync(
        getSidecarPath(join(directory, `${TEST_FILENAME}${index}.json`)),
        JSON.stringify(createStamp(command, OLD_VERSION)),
      );

    const rows = await readStaleRows(INSTALL_VERSION, [directory], []);

    expect(planStaleRows(rows)).toStrictEqual([
      { commands: ["map"], heading: "Map" },
      { commands: ["city-areas"], heading: "City areas" },
      { commands: [`extract ${TEST_FILENAME}`], heading: "Extractions" },
      { commands: [`avatar ${TEST_FILENAME}`], heading: "Exports made from an extraction" },
    ]);
  });

  test("a command no kind lists is planned last under its own heading", async () => {
    expect.hasAssertions();

    const folder = join(directory, "a");
    mkdirSync(folder);
    writeFileSync(join(folder, PROVENANCE_NAME), JSON.stringify(createStamp(`extract ${TEST_FILENAME}`, OLD_VERSION)));
    writeFileSync(
      getSidecarPath(join(directory, `${TEST_FILENAME}.json`)),
      JSON.stringify(createStamp("b", OLD_VERSION)),
    );

    const rows = await readStaleRows(INSTALL_VERSION, [directory], []);

    expect(planStaleRows(rows)).toStrictEqual([
      { commands: [`extract ${TEST_FILENAME}`], heading: "Extractions" },
      { commands: ["b"], heading: "Commands no kind lists" },
    ]);
  });
});
