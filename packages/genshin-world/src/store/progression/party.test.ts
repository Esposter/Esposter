import type { Kit } from "#src/models/kit/Kit";

import { createTestCharacter } from "#src/composables/createTestCharacter.test";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { DATA_FETCH_RETRY_MS } from "#src/services/constants";
import { readCharacterKits } from "#src/services/kit/readCharacterKits";
import { createParty } from "#src/services/party/createParty";
import { flushReads } from "#src/services/shared/flushReads.test";
import { useWorldPartyStore } from "#src/store/progression/party";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { noop, waitForSynchronizedFunctions } from "@esposter/shared";
import { describe, expect, onTestFinished, test, vi } from "vitest";
import { nextTick, shallowRef } from "vue";

vi.mock(import("#src/services/kit/readCharacterKits"));

describe(useWorldPartyStore, () => {
  const FIRST_CHARACTER_ID = 1001;
  const SECOND_CHARACTER_ID = 1002;
  const KIT = {} as Kit;
  const startRoster = (characterIds: number[], heldIds = characterIds) => {
    startTestWorldSession({ startingCharacterIdKitMap: new Map(heldIds.map((id) => [id, KIT])) });
    const worldPartyStore = useWorldPartyStore();
    const heldParty = worldPartyStore.party;
    worldPartyStore.start({
      characterIdConstellationsMap: shallowRef(new Map()),
      savedCharacters: characterIds.map((id) => createTestCharacter(id)),
      savedParty: createParty(characterIds),
    });
    return { heldParty, worldPartyStore };
  };

  test("starting the store seats the saved party where the held one stands, so what holds it keeps the same one", () => {
    expect.hasAssertions();

    const { heldParty, worldPartyStore } = startRoster([FIRST_CHARACTER_ID, SECOND_CHARACTER_ID]);

    expect(worldPartyStore.party).toBe(heldParty);
    expect({
      active: worldPartyStore.activeCharacterId,
      deployed: worldPartyStore.deployedCharacterIds,
      members: [...heldParty.characterIdMemberMap.keys()],
    }).toStrictEqual({
      active: FIRST_CHARACTER_ID,
      deployed: [FIRST_CHARACTER_ID, SECOND_CHARACTER_ID],
      members: [FIRST_CHARACTER_ID, SECOND_CHARACTER_ID],
    });
  });

  test("a deployed character whose kit is held needs no read", async () => {
    expect.hasAssertions();

    const { worldPartyStore } = startRoster([FIRST_CHARACTER_ID]);
    await flushReads();

    expect(readCharacterKits).not.toHaveBeenCalled();
    expect([...worldPartyStore.characterIdKitMap.keys()]).toStrictEqual([FIRST_CHARACTER_ID]);
  });

  test("a failed kit load retries for the missing member while the team stays deployed", async () => {
    expect.hasAssertions();

    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    const logged = vi.spyOn(console, "error").mockImplementation(noop);
    onTestFinished(() => {
      vi.useRealTimers();
      logged.mockRestore();
      vi.mocked(readCharacterKits).mockReset();
    });
    const secondKit = {} as Kit;
    vi.mocked(readCharacterKits)
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(new Map([[SECOND_CHARACTER_ID, secondKit]]));
    const { worldPartyStore } = startRoster([FIRST_CHARACTER_ID, SECOND_CHARACTER_ID], [FIRST_CHARACTER_ID]);
    await nextTick();
    await waitForSynchronizedFunctions();

    expect(worldPartyStore.characterIdKitMap.has(SECOND_CHARACTER_ID)).toBe(false);

    await vi.advanceTimersByTimeAsync(DATA_FETCH_RETRY_MS);

    expect(worldPartyStore.characterIdKitMap.get(FIRST_CHARACTER_ID)).toBe(KIT);
    expect(worldPartyStore.characterIdKitMap.get(SECOND_CHARACTER_ID)).toBe(secondKit);
  });

  test("stopping the store gives the roster back to the Traveler's empty party", () => {
    expect.hasAssertions();

    const { heldParty, worldPartyStore } = startRoster([FIRST_CHARACTER_ID]);
    worldPartyStore.stop();

    expect(worldPartyStore.party).toBe(heldParty);
    expect({
      characters: worldPartyStore.characters,
      deployed: worldPartyStore.deployedCharacterIds,
      kits: worldPartyStore.characterIdKitMap.size,
    }).toStrictEqual({ characters: [], deployed: [TRAVELER_CHARACTER_ID], kits: 0 });
  });
});
