import type { DevCommand } from "#src/models/dev/DevCommand";
import type { DevResult } from "#src/models/dev/DevResult";
import type { Catalogue } from "#src/models/world/Catalogue";
import type { WorldJumpPose } from "#src/models/world/WorldJumpPose";

import { WorldLayer } from "#src/models/world/WorldLayer";
import { createTeleportCommand } from "#src/services/dev/commands/createTeleportCommand";
import { DEV_LANDMARK } from "#src/services/dev/constants.test";
import { createDevRegistry } from "#src/services/dev/createDevRegistry";
import { exposeDevRegistry } from "#src/services/dev/exposeDevRegistry";
import { computeJumpPose } from "#src/services/map/computeJumpPose";
import { describe, expect, test, vi } from "vitest";
import { z } from "zod";

describe(createDevRegistry, () => {
  const TIME_ARGUMENTS = z.object({ hour: z.coerce.number() });
  const GIVE_ARGUMENTS = z.object({ count: z.coerce.number().int().min(1), item: z.string() });

  const createTimeCommand = (calls: string[]): DevCommand<typeof TIME_ARGUMENTS> => ({
    args: TIME_ARGUMENTS,
    argumentNames: ["hour"],
    name: "time",
    run: ({ hour }) => {
      calls.push("time");
      return { ok: true, value: hour };
    },
  });

  const createGiveCommand = (calls: string[]): DevCommand<typeof GIVE_ARGUMENTS> => ({
    args: GIVE_ARGUMENTS,
    argumentNames: ["item", "count"],
    name: "give",
    run: ({ count, item }) => {
      calls.push("give");
      return { ok: true, value: `${item} ${count}` };
    },
  });

  test("valid line runs and reports", () => {
    expect.hasAssertions();

    const calls: string[] = [];
    const registry = createDevRegistry();
    registry.register({ commands: [createTimeCommand(calls)] });

    expect(registry.run("time 21")).toStrictEqual({ ok: true, value: 21 });
    expect(calls).toStrictEqual(["time"]);
  });

  test("bad argument runs nothing", () => {
    expect.hasAssertions();

    const calls: string[] = [];
    const registry = createDevRegistry();
    registry.register({ commands: [createGiveCommand(calls)] });

    expect(registry.run("give Mora lots").ok).toBe(false);
    expect(calls).toStrictEqual([]);
  });

  test("unknown name is refused", () => {
    expect.hasAssertions();

    const registry = createDevRegistry();
    registry.register({ commands: [createTimeCommand([])] });

    expect(registry.run("ti")).toStrictEqual({ error: "unknown command ti; did you mean time?", ok: false, usage: "" });
  });

  test("command whose state is not mounted says so", () => {
    expect.hasAssertions();

    const registry = createDevRegistry();
    const dispose = registry.register({ commands: [createTimeCommand([])] });
    dispose();

    expect(registry.run("time 21")).toStrictEqual({ error: "not available here", ok: false, usage: "time <hour>" });
  });

  test("failure returns its usage", () => {
    expect.hasAssertions();

    const registry = createDevRegistry();
    registry.register({ commands: [createGiveCommand([])] });

    expect(registry.run("give Mora 0")).toStrictEqual({
      error: "Too small: expected number to be >=1",
      ok: false,
      usage: "give <item> <count>",
    });
  });

  test("automation receives data", () => {
    expect.hasAssertions();

    const registry = createDevRegistry();
    registry.register({ commands: [createTimeCommand([])] });
    const target: { __dev?: { run: (line: string) => DevResult } } = {};
    exposeDevRegistry(registry, target);

    const { __dev: automation } = target;

    expect(automation?.run("time 21")).toStrictEqual({ ok: true, value: 21 });
  });

  test("a place of several words is one place when it is quoted, and a single word still is", () => {
    expect.hasAssertions();

    const catalogue: Catalogue = {
      regions: [
        {
          areas: [
            {
              id: "liyue-harbor",
              layer: WorldLayer.Surface,
              name: "Liyue Harbor",
              outline: [
                { x: -100, z: -100 },
                { x: 100, z: -100 },
                { x: 100, z: 100 },
                { x: -100, z: 100 },
              ],
              subareas: [],
              subregion: "",
              weathers: [],
            },
          ],
          id: "liyue",
          name: "Liyue",
        },
      ],
    };
    const landmark = { ...DEV_LANDMARK, areaId: "liyue-harbor" };
    const jumpTo = vi.fn<(pose: WorldJumpPose) => void>();
    const registry = createDevRegistry();
    registry.register({ commands: [createTeleportCommand({ catalogue, getLandmarks: () => [landmark], jumpTo })] });

    expect({ quoted: registry.run('teleport "Liyue Harbor"'), single: registry.run("teleport Liyue") }).toStrictEqual({
      quoted: { ok: true, value: "Liyue Harbor" },
      single: { ok: true, value: "Liyue" },
    });
    expect(jumpTo).toHaveBeenNthCalledWith(1, computeJumpPose(landmark));
    expect(jumpTo).toHaveBeenNthCalledWith(2, computeJumpPose(landmark));
  });
});
