import type { Interactable } from "#src/models/interaction/Interactable";

import { InteractionDispatchOrder } from "#src/models/interaction/InteractionDispatchOrder";
import { useWorldInteractionStore } from "#src/store/interaction";
import { InteractionKind } from "genshin-interface";
import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, test, vi } from "vitest";

const createInteractable = (id: string, kind: InteractionKind): Interactable => ({
  id,
  kind,
  name: "",
  position: { x: 0, y: 0, z: 0 },
});

describe(useWorldInteractionStore, () => {
  const LANDMARK_ID = "landmark";
  const OTHER_ID = "other";

  beforeEach(() => {
    setActivePinia(createPinia());
  });

  test("a kind's specific entry runs ahead of its general one, whatever order they were registered in", () => {
    expect.hasAssertions();

    const worldInteractionStore = useWorldInteractionStore();
    const { dispatchInteraction, register } = worldInteractionStore;
    const general = vi.fn<(interactable: Interactable) => void>();
    const specific = vi.fn<(interactable: Interactable) => void>();
    register({
      kind: InteractionKind.Activate,
      matches: () => true,
      order: InteractionDispatchOrder.ActivateLandmark,
      run: general,
    });
    register({
      kind: InteractionKind.Activate,
      matches: ({ id }) => id === LANDMARK_ID,
      order: InteractionDispatchOrder.ActivateStatue,
      run: specific,
    });
    dispatchInteraction(createInteractable(LANDMARK_ID, InteractionKind.Activate));
    dispatchInteraction(createInteractable(OTHER_ID, InteractionKind.Activate));

    expect(specific).toHaveBeenCalledTimes(1);
    expect(general).toHaveBeenCalledTimes(1);
  });

  test("an entry of another kind does not run for the interactable", () => {
    expect.hasAssertions();

    const worldInteractionStore = useWorldInteractionStore();
    const { dispatchInteraction, register } = worldInteractionStore;
    const open = vi.fn<(interactable: Interactable) => void>();
    register({ kind: InteractionKind.Open, matches: () => true, order: InteractionDispatchOrder.OpenChest, run: open });
    dispatchInteraction(createInteractable(LANDMARK_ID, InteractionKind.Activate));

    expect(open).not.toHaveBeenCalled();
  });

  test("registering an order again replaces the entry there rather than doubling it", () => {
    expect.hasAssertions();

    const worldInteractionStore = useWorldInteractionStore();
    const { dispatchInteraction, register } = worldInteractionStore;
    const first = vi.fn<(interactable: Interactable) => void>();
    const second = vi.fn<(interactable: Interactable) => void>();
    const entry = { kind: InteractionKind.Use, matches: () => true, order: InteractionDispatchOrder.Use };
    register({ ...entry, run: first });
    register({ ...entry, run: second });
    dispatchInteraction(createInteractable(LANDMARK_ID, InteractionKind.Use));

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });

  test("a run is handed the item its matches found, and the matches searches once", () => {
    expect.hasAssertions();

    const worldInteractionStore = useWorldInteractionStore();
    const { dispatchInteraction, register } = worldInteractionStore;
    const landmark = { id: LANDMARK_ID };
    const landmarks = [landmark];
    const matches = vi.fn<(interactable: Interactable) => typeof landmark | undefined>((interactable) =>
      landmarks.find(({ id }) => id === interactable.id),
    );
    const run = vi.fn<(interactable: Interactable, match: { id: string }) => void>();
    const interactable = createInteractable(LANDMARK_ID, InteractionKind.Activate);
    register({ kind: InteractionKind.Activate, matches, order: InteractionDispatchOrder.ActivateLandmark, run });
    dispatchInteraction(interactable);

    expect(matches).toHaveBeenCalledTimes(1);
    expect(run).toHaveBeenCalledWith(interactable, landmark);
  });

  test("stop clears every entry, and an undefined interactable runs nothing", () => {
    expect.hasAssertions();

    const worldInteractionStore = useWorldInteractionStore();
    const { dispatchInteraction, register, stop } = worldInteractionStore;
    const run = vi.fn<(interactable: Interactable) => void>();
    register({ kind: InteractionKind.Dig, matches: () => true, order: InteractionDispatchOrder.DigChest, run });
    dispatchInteraction(undefined);
    stop();
    dispatchInteraction(createInteractable(LANDMARK_ID, InteractionKind.Dig));

    expect(run).not.toHaveBeenCalled();
  });
});
