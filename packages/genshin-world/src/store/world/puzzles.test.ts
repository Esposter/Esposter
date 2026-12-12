import type { KitBody } from "#src/models/kit/KitBody";
import type { PuzzleHit } from "#src/models/puzzle/PuzzleHit";
import type { PuzzlePlace } from "#src/models/puzzle/PuzzlePlace";
import type { Seelie } from "#src/models/puzzle/Seelie";
import type { WorldTables } from "#src/models/world/WorldTables";

import { PuzzleKind } from "#src/models/puzzle/PuzzleKind";
import { SeelieState } from "#src/models/puzzle/SeelieState";
import { TimeTrialChallengeState } from "#src/models/puzzle/TimeTrialChallengeState";
import { Element } from "#src/models/shared/Element";
import { SEELIE_FOLLOW_DISTANCE, TIME_TRIAL_MARKER_REACH_DISTANCE } from "#src/services/puzzle/constants";
import { strikeTimeTrialTarget } from "#src/services/puzzle/strikeTimeTrialTarget";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { useWorldTablesStore } from "#src/store/session/tables";
import { worldTables } from "#src/store/session/worldTables.fixture";
import { useWorldPuzzlesStore } from "#src/store/world/puzzles";
import { storeToRefs } from "pinia";
import { describe, expect, test } from "vitest";

const createSeelie = (id: string): Seelie => ({
  court: { x: 10, z: 0 },
  id,
  progress: 0,
  start: { x: 0, z: 0 },
  state: SeelieState.Resting,
  unfollowedSeconds: 0,
});

const createPuzzles = ({
  monumentPlaces = [],
  seelies = [],
  shrinePlaces = [],
  timeTrialPlaces = [],
  ...overrides
}: Partial<
  Pick<WorldTables, "monumentPlaces" | "seelies" | "shrinePlaces" | "timeTrialPlaces"> &
    Parameters<ReturnType<typeof useWorldPuzzlesStore>["start"]>[0]
> = {}) => {
  startTestWorldSession();
  useWorldTablesStore().fill({ ...worldTables, monumentPlaces, seelies, shrinePlaces, timeTrialPlaces });
  const worldPuzzlesStore = useWorldPuzzlesStore();
  worldPuzzlesStore.start({
    getCharacterPosition: () => ({ x: 0, z: 0 }),
    savedSettledSeelieIds: new Set(),
    savedSolvedPuzzleIds: new Set(),
    ...overrides,
  });
  const { stepWorldPuzzles, strikeWorldPuzzles } = worldPuzzlesStore;
  const { puzzleChestPlaces, settledSeelieIds, solvedPuzzleIds } = storeToRefs(worldPuzzlesStore);
  // The markers are the store's reactive arrays, which stay the same ones until it starts again, and the sets read off
  // Them are refs, since each read is a new set
  return {
    monumentMarkers: worldPuzzlesStore.monumentMarkers,
    puzzleChestPlaces,
    puzzleSeelies: worldPuzzlesStore.puzzleSeelies,
    settledSeelieIds,
    shrineMarkers: worldPuzzlesStore.shrineMarkers,
    solvedPuzzleIds,
    stepWorldPuzzles,
    strikeWorldPuzzles,
    timeTrialMarkers: worldPuzzlesStore.timeTrialMarkers,
  };
};

describe(useWorldPuzzlesStore, () => {
  const MONUMENT_ID = "d";
  const MONUMENT_PLACE: PuzzlePlace = {
    id: MONUMENT_ID,
    kind: PuzzleKind.ElementalMonument,
    monument: { element: Element.Pyro, isProvisional: true, isTimed: false },
    position: { x: 0, z: 0 },
  };
  // A body two metres from the monument, and a hit whose area is a full circle of ten metres about its feet
  const STRIKING_BODY: KitBody = { facing: 0, height: 0, position: { x: 2, z: 0 } };
  const FULL_CIRCLE_AREA = { angle: Math.PI * 2, height: 10, radius: 10 };
  const PYRO_HIT: PuzzleHit = { element: Element.Pyro, gauge: 1, hitArea: FULL_CIRCLE_AREA };
  const HYDRO_HIT: PuzzleHit = { element: Element.Hydro, gauge: 1, hitArea: FULL_CIRCLE_AREA };

  const SETTLED_SEELIE_ID = "a";
  const RESTING_SEELIE_ID = "b";
  const TIME_TRIAL_ID = "c";
  const timeTrialPlace: PuzzlePlace = {
    id: TIME_TRIAL_ID,
    kind: PuzzleKind.TimeTrialChallenge,
    position: { x: 0, z: 0 },
  };

  const SHRINE_ID = "e";
  const shrinePlace: PuzzlePlace = { id: SHRINE_ID, kind: PuzzleKind.ShrineOfDepths, position: { x: 0, z: 0 } };

  test("a Seelie the save names as settled starts settled at its court", () => {
    expect.hasAssertions();

    const { settledSeelieIds } = createPuzzles({
      savedSettledSeelieIds: new Set([SETTLED_SEELIE_ID]),
      seelies: [createSeelie(SETTLED_SEELIE_ID), createSeelie(RESTING_SEELIE_ID)],
    });

    expect([...settledSeelieIds.value]).toStrictEqual([SETTLED_SEELIE_ID]);
  });

  test("a resting Seelie the character stands by is led on the step", () => {
    expect.hasAssertions();

    const { puzzleSeelies, stepWorldPuzzles } = createPuzzles({ seelies: [createSeelie(RESTING_SEELIE_ID)] });
    stepWorldPuzzles(1, { x: SEELIE_FOLLOW_DISTANCE, z: 0 });

    expect(puzzleSeelies.map(({ state }) => state)).toStrictEqual([SeelieState.Led]);
  });

  test("a time trial challenge starts once the character reaches its marker", () => {
    expect.hasAssertions();

    const { stepWorldPuzzles, timeTrialMarkers } = createPuzzles({ timeTrialPlaces: [timeTrialPlace] });
    stepWorldPuzzles(0, { x: TIME_TRIAL_MARKER_REACH_DISTANCE + 1, z: 0 });
    const idleStates = timeTrialMarkers.map(({ challenge }) => challenge.state);
    stepWorldPuzzles(0, { x: TIME_TRIAL_MARKER_REACH_DISTANCE, z: 0 });

    expect({ idleStates, states: timeTrialMarkers.map(({ challenge }) => challenge.state) }).toStrictEqual({
      idleStates: [TimeTrialChallengeState.Idle],
      states: [TimeTrialChallengeState.Running],
    });
  });

  test("a challenge solved in play joins the solved puzzle ids", () => {
    expect.hasAssertions();

    const { solvedPuzzleIds, stepWorldPuzzles, timeTrialMarkers } = createPuzzles({
      timeTrialPlaces: [timeTrialPlace],
    });
    stepWorldPuzzles(0, timeTrialPlace.position);
    for (const { challenge } of timeTrialMarkers) strikeTimeTrialTarget(challenge);

    expect([...solvedPuzzleIds.value]).toStrictEqual([TIME_TRIAL_ID]);
  });

  test("a solved puzzle is kept solved after a reload", () => {
    expect.hasAssertions();

    const { solvedPuzzleIds, stepWorldPuzzles, timeTrialMarkers } = createPuzzles({
      savedSolvedPuzzleIds: new Set([TIME_TRIAL_ID]),
      timeTrialPlaces: [timeTrialPlace],
    });
    stepWorldPuzzles(1, timeTrialPlace.position);

    expect({
      solvedPuzzleIds: [...solvedPuzzleIds.value],
      states: timeTrialMarkers.map(({ challenge }) => challenge.state),
    }).toStrictEqual({ solvedPuzzleIds: [TIME_TRIAL_ID], states: [TimeTrialChallengeState.Solved] });
  });

  test.each([
    ["a strike of its element lights a monument", PYRO_HIT, true],
    ["a strike of another element does not light a monument", HYDRO_HIT, false],
  ])("%s", (_title, hit, expectedIsLit) => {
    expect.hasAssertions();

    const { monumentMarkers, strikeWorldPuzzles } = createPuzzles({ monumentPlaces: [MONUMENT_PLACE] });
    strikeWorldPuzzles(STRIKING_BODY, hit);

    expect(monumentMarkers.map(({ puzzle }) => puzzle.monuments.map(({ isLit }) => isLit))).toStrictEqual([
      [expectedIsLit],
    ]);
  });

  test("a shrine the save names as opened is kept open", () => {
    expect.hasAssertions();

    const { shrineMarkers, solvedPuzzleIds } = createPuzzles({
      savedSolvedPuzzleIds: new Set([SHRINE_ID]),
      shrinePlaces: [shrinePlace],
    });

    expect({
      isOpen: shrineMarkers.map(({ shrine }) => shrine.isOpen),
      solvedPuzzleIds: [...solvedPuzzleIds.value],
    }).toStrictEqual({ isOpen: [true], solvedPuzzleIds: [SHRINE_ID] });
  });

  test("finishing every target in time spawns the chest", () => {
    expect.hasAssertions();

    const { puzzleChestPlaces, stepWorldPuzzles, strikeWorldPuzzles, timeTrialMarkers } = createPuzzles({
      timeTrialPlaces: [timeTrialPlace],
    });
    stepWorldPuzzles(0, { x: TIME_TRIAL_MARKER_REACH_DISTANCE, z: 0 });
    strikeWorldPuzzles(STRIKING_BODY, PYRO_HIT);

    expect({
      chests: puzzleChestPlaces.value.length,
      states: timeTrialMarkers.map(({ challenge }) => challenge.state),
    }).toStrictEqual({ chests: 1, states: [TimeTrialChallengeState.Solved] });
  });
});
