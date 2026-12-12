import { ScreenKind } from "#src/models/screen/ScreenKind";
import { PartyDownClaimOrder } from "#src/models/world/PartyDownClaimOrder";
import { useWorldPartyDownStore } from "#src/store/session/partyDown";
import { useWorldScreenStore } from "#src/store/session/screen";
import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, test, vi } from "vitest";

describe(useWorldPartyDownStore, () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  test("a claim is asked ahead of a later one, whatever order they were registered in, and the first to handle the fall ends the asking", () => {
    expect.hasAssertions();

    const worldPartyDownStore = useWorldPartyDownStore();
    const { dispatchPartyDown, register } = worldPartyDownStore;
    const trial = vi.fn<() => boolean>(() => true);
    const domain = vi.fn<() => boolean>(() => true);
    register(PartyDownClaimOrder.Domain, domain);
    register(PartyDownClaimOrder.Trial, trial);
    dispatchPartyDown();

    expect(trial).toHaveBeenCalledExactlyOnceWith();
    expect(domain).not.toHaveBeenCalled();
  });

  test("a claim that does not handle the fall passes it to the next, which is asked", () => {
    expect.hasAssertions();

    const worldPartyDownStore = useWorldPartyDownStore();
    const { dispatchPartyDown, register } = worldPartyDownStore;
    const trial = vi.fn<() => boolean>(() => false);
    const domain = vi.fn<() => boolean>(() => true);
    register(PartyDownClaimOrder.Trial, trial);
    register(PartyDownClaimOrder.Domain, domain);
    dispatchPartyDown();

    expect(trial).toHaveBeenCalledExactlyOnceWith();
    expect(domain).toHaveBeenCalledExactlyOnceWith();
  });

  test("when no claim handles the fall, the game over screen opens", () => {
    expect.hasAssertions();

    const worldPartyDownStore = useWorldPartyDownStore();
    const { dispatchPartyDown, register } = worldPartyDownStore;
    const worldScreenStore = useWorldScreenStore();
    register(PartyDownClaimOrder.Domain, () => false);
    dispatchPartyDown();

    expect(worldScreenStore.screenKind).toBe(ScreenKind.GameOver);
  });

  test("a claim handling the fall leaves the screen where it is", () => {
    expect.hasAssertions();

    const worldPartyDownStore = useWorldPartyDownStore();
    const { dispatchPartyDown, register } = worldPartyDownStore;
    const worldScreenStore = useWorldScreenStore();
    register(PartyDownClaimOrder.Trial, () => true);
    dispatchPartyDown();

    expect(worldScreenStore.screenKind).toBe(ScreenKind.World);
  });

  test("registering an order again replaces the claim there rather than doubling it", () => {
    expect.hasAssertions();

    const worldPartyDownStore = useWorldPartyDownStore();
    const { dispatchPartyDown, register } = worldPartyDownStore;
    const first = vi.fn<() => boolean>(() => true);
    const second = vi.fn<() => boolean>(() => true);
    register(PartyDownClaimOrder.Trial, first);
    register(PartyDownClaimOrder.Trial, second);
    dispatchPartyDown();

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledExactlyOnceWith();
  });

  test("stop clears every claim, so a fall after it opens the game over screen", () => {
    expect.hasAssertions();

    const worldPartyDownStore = useWorldPartyDownStore();
    const { dispatchPartyDown, register, stop } = worldPartyDownStore;
    const worldScreenStore = useWorldScreenStore();
    const trial = vi.fn<() => boolean>(() => true);
    register(PartyDownClaimOrder.Trial, trial);
    stop();
    dispatchPartyDown();

    expect(trial).not.toHaveBeenCalled();
    expect(worldScreenStore.screenKind).toBe(ScreenKind.GameOver);
  });
});
