import type { StateMachineStateMap } from "#src/models/dungeons/state/StateMachineStateMap";

import { StateMachine } from "#src/services/dungeons/state/StateMachine";
import { createSceneWithPlugins } from "#src/services/phaser/createSceneWithPlugins.test";
import { describe, expect, test, vi } from "vitest";

describe(StateMachine, () => {
  // The scene is only passed through to the states, which these tests never read
  const scene = createSceneWithPlugins();

  const createMachine = (stateMap: StateMachineStateMap<"a" | "b">) => {
    const stateMachine = new StateMachine<"a" | "b">();
    stateMachine.scene = scene;
    stateMachine.stateMap = stateMap;
    return stateMachine;
  };

  test("moving into the state it is already in runs nothing", async () => {
    expect.hasAssertions();

    const onEnter = vi.fn<() => void>();
    const onExit = vi.fn<() => void>();
    const stateMachine = createMachine({ a: { name: "a", onEnter, onExit }, b: { name: "b" } });
    await stateMachine.setState("a");
    await stateMachine.setState("a");

    expect(onEnter).toHaveBeenCalledTimes(1);
    expect(onExit).not.toHaveBeenCalled();
  });

  test("exits the current state, waiting for an async exit, before entering the next one", async () => {
    expect.hasAssertions();

    const calls: string[] = [];
    const stateMachine = createMachine({
      a: {
        name: "a",
        onEnter: () => {
          calls.push("enter a");
        },
        onExit: async () => {
          await Promise.resolve();
          calls.push("exit a");
        },
      },
      b: {
        name: "b",
        onEnter: () => {
          calls.push("enter b");
        },
      },
    });
    await stateMachine.setState("a");
    await stateMachine.setState("b");

    expect(calls).toStrictEqual(["enter a", "exit a", "enter b"]);
    expect(stateMachine.currentState.name).toBe("b");
  });

  test("clearing the machine exits the current state and leaves no state current", async () => {
    expect.hasAssertions();

    const onExit = vi.fn<() => void>();
    const stateMachine = createMachine({ a: { name: "a", onExit }, b: { name: "b" } });
    await stateMachine.setState("a");
    await stateMachine.setState();

    expect(onExit).toHaveBeenCalledWith(scene);
    expect(stateMachine.currentState.name).toBeUndefined();
  });
});
