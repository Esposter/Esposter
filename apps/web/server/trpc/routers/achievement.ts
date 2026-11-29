import type { AchievementDefinitionViewMap } from "#shared/models/achievement/AchievementDefinitionViewMap";
import type { PointsLeaderboard } from "#shared/models/achievement/PointsLeaderboard";
import type { AchievementName, UserAchievementInAchievementWithRelations } from "@esposter/db-schema";

import { achievementPointsSummation } from "#server/services/achievement/achievementPointsSummation";
import { buildPointsLeaderboard } from "#server/services/achievement/buildPointsLeaderboard";
import { router } from "#server/trpc/index";
import { standardAuthedProcedure } from "#server/trpc/procedure/standardAuthedProcedure";
import { standardRateLimitedProcedure } from "#server/trpc/procedure/standardRateLimitedProcedure";
import { readUserAchievementsInputSchema } from "#shared/models/db/achievement/ReadUserAchievementsInput";
import { AchievementDefinitionMap } from "#shared/services/achievement/AchievementDefinitionMap";
import { achievementDefinitions } from "#shared/services/achievement/achievementDefinitions";
import { HIDDEN_ACHIEVEMENT_DESCRIPTION } from "#shared/services/achievement/constants";
import {
  achievementsInAchievement,
  UserAchievementInAchievementRelations,
  userAchievementsInAchievement,
  usersInAuth,
} from "@esposter/db-schema";
import { omitUndefined, takeOne } from "@esposter/shared";
import { TRPCError } from "@trpc/server";
import { count, eq, isNotNull } from "drizzle-orm";

export const achievementRouter = router({
  readAchievementMap: standardAuthedProcedure
    .meta({ staticReason: "The user object pushes each unlock to its owner's sockets as a typed event" })
    .query<AchievementDefinitionViewMap>(async ({ ctx }) => {
      const userId = ctx.user.id;
      const unlockedUserAchievements = await ctx.db.query.userAchievementsInAchievement.findMany({
        where: { unlockedAt: { isNotNull: true }, userId: { eq: userId } },
        with: UserAchievementInAchievementRelations,
      });
      // The map ships the fields a client takes, named one by one: the trigger's zod schema and the predicates are
      // Server-only, and the schema's cycles cannot be sent as JSON. A field a definition gains is withheld until it is
      // Named here, so it cannot reach the client by omission
      return Object.fromEntries(
        Object.entries(AchievementDefinitionMap).map(([achievementName, definition]) => [
          achievementName,
          omitUndefined({
            amount: definition.amount,
            category: definition.category,
            description:
              definition.isHidden &&
              !unlockedUserAchievements.some(({ achievement }) => achievement.name === achievementName)
                ? HIDDEN_ACHIEVEMENT_DESCRIPTION
                : definition.description,
            icon: definition.icon,
            incrementAmount: definition.incrementAmount,
            isHidden: definition.isHidden,
            points: definition.points,
            triggerPath: definition.triggerPath,
          }),
        ]),
      );
    }),
  // The share of registered users who have unlocked each achievement, as a percentage. Every definition is keyed, so
  // One nobody has earned reads 0 rather than being absent
  readAchievementRarities: standardRateLimitedProcedure
    .meta({
      staticReason:
        "Recomputed on read from every user's unlocks, which any user's mutation can move, so publishing each unlock would refetch every open board",
    })
    .query<Record<AchievementName, number>>(async ({ ctx }) => {
      const [totalUserRows, unlockCounts] = await Promise.all([
        ctx.db.select({ totalUsers: count() }).from(usersInAuth),
        ctx.db
          .select({ achievementName: achievementsInAchievement.name, unlockCount: count() })
          .from(userAchievementsInAchievement)
          .innerJoin(
            achievementsInAchievement,
            eq(achievementsInAchievement.id, userAchievementsInAchievement.achievementId),
          )
          .where(isNotNull(userAchievementsInAchievement.unlockedAt))
          .groupBy(achievementsInAchievement.name),
      ]);
      const { totalUsers } = takeOne(totalUserRows);
      const achievementUnlockCountMap = new Map(
        unlockCounts.map(({ achievementName, unlockCount }) => [achievementName, unlockCount]),
      );
      return Object.fromEntries(
        achievementDefinitions.map(({ name }) => [
          name,
          ((achievementUnlockCountMap.get(name) ?? 0) / Math.max(totalUsers, 1)) * 100,
        ]),
      );
    }),
  readPointsLeaderboard: standardRateLimitedProcedure
    .meta({
      staticReason:
        "Recomputed on read from every user's unlocks, which any user's mutation can move, so publishing each unlock would refetch every open board",
    })
    .query<PointsLeaderboard>(async ({ ctx }) => {
      const userTotals = await ctx.db
        .select({
          points: achievementPointsSummation,
          unlockCount: count(),
          user: { id: usersInAuth.id, image: usersInAuth.image, name: usersInAuth.name },
        })
        .from(userAchievementsInAchievement)
        .innerJoin(
          achievementsInAchievement,
          eq(achievementsInAchievement.id, userAchievementsInAchievement.achievementId),
        )
        .innerJoin(usersInAuth, eq(usersInAuth.id, userAchievementsInAchievement.userId))
        .where(isNotNull(userAchievementsInAchievement.unlockedAt))
        .groupBy(usersInAuth.id);
      return buildPointsLeaderboard(userTotals, ctx.user?.id);
    }),
  readUserAchievements: standardRateLimitedProcedure
    .meta({
      staticReason:
        "Unlocks reach the owner's sockets as a typed event the user object pushes, so a public reader loads them once",
    })
    .input(readUserAchievementsInputSchema)
    .query<UserAchievementInAchievementWithRelations[]>(({ ctx, input }) => {
      const userId = ctx.user?.id;
      const targetUserId = input ?? userId;
      if (!targetUserId) throw new TRPCError({ code: "UNAUTHORIZED" });
      // The endpoint is deliberately public (openspec/specs/user/public-profile/design.md), so anyone may ask
      // For anyone's Achievements — but only the unlocked ones. A locked row names a hidden achievement the viewer
      // Has not earned, and an in-progress row publishes how far along someone is; the public profile renders
      // Neither, so the filter belongs here rather than in the one surface that currently happens to drop them
      return ctx.db.query.userAchievementsInAchievement.findMany({
        where: { ...(targetUserId !== userId && { unlockedAt: { isNotNull: true } }), userId: { eq: targetUserId } },
        with: UserAchievementInAchievementRelations,
      });
    }),
});
