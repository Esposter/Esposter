import { walkWindow } from "#src/services/genshinParity/shared/walkWindow";
import { describe, expect, test } from "vitest";

describe(walkWindow, () => {
  const size = { height: 3, width: 3 };

  test("clamps the window to the frame's edges, so a corner pixel visits its own and three neighbours", () => {
    expect.hasAssertions();

    const visited: number[] = [];
    walkWindow(0, 1, size, (neighbour) => {
      visited.push(neighbour);
    });

    expect(visited).toStrictEqual([0, 1, 3, 4]);
  });

  test("ends the walk at the first visit that returns true", () => {
    expect.hasAssertions();

    const visited: number[] = [];
    const isStopped = walkWindow(4, 1, size, (neighbour) => {
      visited.push(neighbour);
      return neighbour === 1;
    });

    expect(isStopped).toBe(true);
    expect(visited).toStrictEqual([0, 1]);
  });
});
