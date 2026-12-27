import type { RunFitEntry } from "#src/models/genshinAssets/fit/RunFitEntry";
import type { DryRunOptions } from "#src/models/shared/DryRunOptions";
import type { GameDataBuild } from "#src/models/shared/GameDataBuild";

import { runFits } from "#src/services/genshinAssets/fit/runFits";
import { describe, expect, test } from "vitest";

describe(runFits, () => {
  const fits: [name: string, fit: () => Promise<GameDataBuild>][] = [
    ["clouds", () => Promise.resolve({ notes: ["clouds"], objects: { "login/clouds": 0 } })],
    [
      "sky",
      () => Promise.resolve({ indexes: { "login/skies": { night: 2 } }, notes: ["sky"], objects: { "login/sky": 1 } }),
    ],
  ];

  test("merges every fit's notes, records and indexes", async () => {
    expect.hasAssertions();
    await expect(runFits(fits, [], { isDryRun: false })).resolves.toStrictEqual({
      indexes: { "login/skies": { night: 2 } },
      notes: ["clouds", "sky"],
      objects: { "login/clouds": 0, "login/sky": 1 },
      retired: [],
    });
  });

  // The command publishes each record as its own key scope, so a fit run alone must return only its own records
  test("returns only the records of the fits named", async () => {
    expect.hasAssertions();
    await expect(runFits(fits, ["sky"], { isDryRun: false })).resolves.toStrictEqual({
      indexes: { "login/skies": { night: 2 } },
      notes: ["sky"],
      objects: { "login/sky": 1 },
      retired: [],
    });
  });

  // A group's name runs every fit under it, so `ground` runs each area's ground fit and `ground/a` runs one of them
  test("runs every fit under a group's name", async () => {
    expect.hasAssertions();
    await expect(
      runFits(
        [
          ["ground/a", () => Promise.resolve({ notes: ["a"], objects: { "ground/a": 0 } })],
          ["ground/b", () => Promise.resolve({ notes: ["b"], objects: { "ground/b": 1 } })],
          ["sky", () => Promise.resolve({ notes: ["sky"], objects: { "login/sky": 2 } })],
        ],
        ["ground"],
        { isDryRun: false },
      ),
    ).resolves.toStrictEqual({
      indexes: {},
      notes: ["a", "b"],
      objects: { "ground/a": 0, "ground/b": 1 },
      retired: [],
    });
  });

  // A fit's compute holds the thread, so a record another fit fetched meanwhile would outwait its timeout. The fits run
  // In the order they are given, not the order of their names, so `sky` runs before `clouds` here
  test("runs one fit at a time, in the order they are given", async () => {
    expect.hasAssertions();

    const events: string[] = [];
    const createFit = (name: string) => async (): Promise<GameDataBuild> => {
      events.push(`${name} start`);
      await Promise.resolve();
      events.push(`${name} end`);
      return { notes: [], objects: {} };
    };
    await runFits(
      [
        ["sky", createFit("sky")],
        ["clouds", createFit("clouds")],
      ],
      [],
      { isDryRun: false },
    );

    expect(events).toStrictEqual(["sky start", "sky end", "clouds start", "clouds end"]);
  });

  // No record is published until the run ends, so a fit that reads another's takes it from the run
  test("hands each fit the records fitted before it", async () => {
    expect.hasAssertions();

    const handed: Parameters<RunFitEntry[1]>[1][] = [];
    const createFit =
      (name: string): RunFitEntry[1] =>
      (_options, fittedObjects) => {
        handed.push(fittedObjects);
        return Promise.resolve({ notes: [], objects: { [name]: 0 } });
      };
    await runFits(
      [
        ["lofts", createFit("lofts")],
        ["halos", createFit("halos")],
      ],
      [],
      { isDryRun: false },
    );

    expect(handed).toStrictEqual([{}, { lofts: 0 }]);
  });

  // An opt-in fit reads an export the install must make first, so a run of the component's fits leaves it out, and it
  // Runs only when it is named
  test("runs an opt-in fit only when it is named", async () => {
    expect.hasAssertions();

    const optIn: [name: string, fit: () => Promise<GameDataBuild>, options: { isOptIn: boolean }] = [
      "pictures",
      () => Promise.resolve({ notes: ["pictures"], objects: { "character/pictures": 2 } }),
      { isOptIn: true },
    ];
    const withOptIn = [...fits, optIn];

    await expect(runFits(withOptIn, [], { isDryRun: false })).resolves.toStrictEqual({
      indexes: { "login/skies": { night: 2 } },
      notes: ["clouds", "sky"],
      objects: { "login/clouds": 0, "login/sky": 1 },
      retired: [],
    });
    await expect(runFits(withOptIn, ["pictures"], { isDryRun: false })).resolves.toStrictEqual({
      indexes: {},
      notes: ["pictures"],
      objects: { "character/pictures": 2 },
      retired: [],
    });
  });

  test("refuses a name no fit has", async () => {
    expect.hasAssertions();
    await expect(runFits(fits, [""], { isDryRun: false })).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: , not a fit: one of clouds, sky]`,
    );
  });

  // Names are matched against the fits' own names, so a prototype's name is no fit and is refused like any unknown name
  test("refuses a prototype's name, which no fit has", async () => {
    expect.hasAssertions();
    await expect(runFits(fits, ["toString"], { isDryRun: false })).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: toString, not a fit: one of clouds, sky]`,
    );
  });

  // A dry run reaches every fit, so a fit that writes a world data file under it writes none
  test("hands the dry run to every fit it runs", async () => {
    expect.hasAssertions();

    const dryRuns: boolean[] = [];
    const createFit = ({ isDryRun }: DryRunOptions): Promise<GameDataBuild> => {
      dryRuns.push(isDryRun);
      return Promise.resolve({ notes: [], objects: {} });
    };
    await runFits(
      [
        ["clouds", createFit],
        ["sky", createFit],
      ],
      [],
      { isDryRun: true },
    );

    expect(dryRuns).toStrictEqual([true, true]);
  });
});
