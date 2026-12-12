// @vitest-environment nuxt
import type { PointsLeaderboard } from "#shared/models/achievement/PointsLeaderboard";

import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import AchievementLeaderboardCard from "#src/components/Achievement/Leaderboard/Card.vue";
import AchievementLeaderboard from "#src/components/Achievement/Leaderboard/Index.vue";
import UiErrorState from "#src/components/Ui/ErrorState.vue";
import { TEST_TRPC_ERROR } from "#src/services/trpc/constants.test";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { flushPromises } from "@vue/test-utils";
import { describe, expect, test, vi } from "vitest";

describe("achievementLeaderboard", () => {
  const { trpcMsw } = setupMswTrpc();
  const leaderboard: PointsLeaderboard = { entries: [] };

  test("draws the loading rows while the leaderboard is out", async () => {
    expect.hasAssertions();

    const { promise: readGate, resolve: releaseRead } = Promise.withResolvers<void>();
    trpcMsw.achievement.readPointsLeaderboard.query(async () => {
      await readGate;
      return leaderboard;
    });
    const component = await mountSuspendedInHost(AchievementLeaderboard);

    expect(component.find('[aria-busy="true"]').exists()).toBe(true);
    expect(component.findComponent(AchievementLeaderboardCard).exists()).toBe(false);

    releaseRead();
    await flushPromises();
  });

  test("a failed read draws the error state, and its retry reads the leaderboard again", async () => {
    expect.hasAssertions();

    const readPointsLeaderboard = vi
      .fn<() => PointsLeaderboard>()
      .mockImplementationOnce(() => {
        throw TEST_TRPC_ERROR;
      })
      .mockReturnValue(leaderboard);
    trpcMsw.achievement.readPointsLeaderboard.query(readPointsLeaderboard);
    const component = await mountSuspendedInHost(AchievementLeaderboard);
    await flushPromises();

    expect(component.findComponent(UiErrorState).exists()).toBe(true);

    await component.get("button").trigger("click");
    await flushPromises();

    expect(readPointsLeaderboard).toHaveBeenCalledTimes(2);
    expect(component.findComponent(AchievementLeaderboardCard).exists()).toBe(true);
  });
});
