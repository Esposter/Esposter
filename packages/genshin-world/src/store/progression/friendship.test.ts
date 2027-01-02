import { DATA_FETCH_RETRY_MS } from "#src/services/constants";
import { readFriendshipLevels } from "#src/services/friendship/readFriendshipLevels";
import { readFriendshipNamecards } from "#src/services/friendship/readFriendshipNamecards";
import { useWorldFriendshipStore } from "#src/store/progression/friendship";
import { startTestWorldFriendship } from "#src/store/progression/friendship.fixture";
import { useWorldSessionStore } from "#src/store/session/session";
import { restartTestWorldSession, startTestWorldSession } from "#src/store/session/session.fixture";
import { noop, waitForSynchronizedFunctions } from "@esposter/shared";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/friendship/readFriendshipLevels"));
vi.mock(import("#src/services/friendship/readFriendshipNamecards"));

describe(useWorldFriendshipStore, () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    vi.spyOn(console, "error").mockImplementation(noop);
    vi.mocked(readFriendshipNamecards).mockClear().mockResolvedValue([]);
    vi.mocked(readFriendshipLevels).mockClear();
    startTestWorldSession();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  test("a failed level read recovers without restarting the world or reloading namecards", async () => {
    expect.hasAssertions();

    const worldFriendshipStore = useWorldFriendshipStore();
    vi.mocked(readFriendshipLevels)
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValue([{ exp: 0, level: 1 }]);
    worldFriendshipStore.start();
    await waitForSynchronizedFunctions();

    expect(worldFriendshipStore.friendshipLevels).toBeUndefined();

    await vi.advanceTimersByTimeAsync(DATA_FETCH_RETRY_MS);

    expect(worldFriendshipStore.friendshipLevels).toStrictEqual([{ exp: 0, level: 1 }]);
    expect(readFriendshipNamecards).toHaveBeenCalledTimes(1);
  });

  test("a failed namecard read retries without holding up the level table", async () => {
    expect.hasAssertions();

    const worldFriendshipStore = useWorldFriendshipStore();
    const card = { characterId: 1, itemId: 2, level: 10, nameTextId: 3 };
    vi.mocked(readFriendshipLevels).mockResolvedValue([{ exp: 0, level: 1 }]);
    vi.mocked(readFriendshipNamecards).mockRejectedValueOnce(new Error("offline")).mockResolvedValue([card]);
    worldFriendshipStore.start();
    await waitForSynchronizedFunctions();

    expect(worldFriendshipStore.friendshipLevels).toStrictEqual([{ exp: 0, level: 1 }]);

    await vi.advanceTimersByTimeAsync(DATA_FETCH_RETRY_MS);

    expect(worldFriendshipStore.friendshipNamecards).toStrictEqual([card]);
    expect(readFriendshipLevels).toHaveBeenCalledTimes(1);
  });

  test("a pending retry cannot start a read in the next session", async () => {
    expect.hasAssertions();

    const worldSessionStore = useWorldSessionStore();
    const worldFriendshipStore = useWorldFriendshipStore();
    vi.mocked(readFriendshipLevels).mockResolvedValue([{ exp: 0, level: 1 }]);
    vi.mocked(readFriendshipNamecards).mockRejectedValueOnce(new Error("offline"));
    worldFriendshipStore.start();
    await waitForSynchronizedFunctions();
    worldSessionStore.stop();
    restartTestWorldSession();
    await vi.advanceTimersByTimeAsync(DATA_FETCH_RETRY_MS);

    expect(readFriendshipNamecards).toHaveBeenCalledTimes(1);
  });

  test("stopping during an outage cancels the next attempt", async () => {
    expect.hasAssertions();

    const worldFriendshipStore = useWorldFriendshipStore();
    vi.mocked(readFriendshipLevels).mockRejectedValue(new Error("offline"));
    worldFriendshipStore.start();
    await waitForSynchronizedFunctions();
    await vi.advanceTimersByTimeAsync(DATA_FETCH_RETRY_MS);

    expect(readFriendshipLevels).toHaveBeenCalledTimes(2);

    worldFriendshipStore.stop();
    await vi.advanceTimersByTimeAsync(DATA_FETCH_RETRY_MS);

    expect(readFriendshipLevels).toHaveBeenCalledTimes(2);
  });

  test("stopping the store forgets the levels and the namecards", () => {
    expect.hasAssertions();

    const worldFriendshipStore = startTestWorldFriendship([{ exp: 0, level: 1 }]);
    worldFriendshipStore.stop();

    expect({
      friendshipLevels: worldFriendshipStore.friendshipLevels,
      friendshipNamecards: worldFriendshipStore.friendshipNamecards,
    }).toStrictEqual({ friendshipLevels: undefined, friendshipNamecards: [] });
  });
});
