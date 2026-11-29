import type { AuthedContext } from "#server/models/auth/AuthedContext";
import type { UserAchievementInAchievementWithRelations } from "@esposter/db-schema";

import { callUserObjects } from "#server/services/realtime/callUserObjects";
import { requireMutation } from "#server/trpc/guards/requireMutation";
import { achievementDefinitions } from "#shared/services/achievement/achievementDefinitions";
import { applyCounterDelta } from "@esposter/db";
import { achievementsInAchievement, DatabaseEntityType, userAchievementsInAchievement } from "@esposter/db-schema";
import { getResultAsync, noop, Operation } from "@esposter/shared";
import { initTRPC } from "@trpc/server";
import { isNull, sql } from "drizzle-orm";

const t = initTRPC.context<AuthedContext>().create();
// Best-effort: a failure here loses one unlock, never the mutation that has already committed.
export const achievementPlugin = t.procedure.use(async ({ ctx, getRawInput, next, path, type }) => {
  const result = await next();
  if (!result.ok || type !== "mutation") return result;

  const userId = ctx.user.id;

  await getResultAsync(async () => {
    const rawInput = await getRawInput();
    const updatedUserAchievements: UserAchievementInAchievementWithRelations[] = [];

    // Each definition upserts its own row, so they overlap
    await Promise.all(
      achievementDefinitions
        .filter(({ triggerPath }) => triggerPath === path)
        .map(({ amount = 1, check, incrementAmount = 1, name }) =>
          getResultAsync(async () => {
            if (!check(rawInput)) return;
            // Upserted rather than read-then-inserted: concurrent mutations both miss the row and race to insert.
            // The no-op set is what makes RETURNING yield the existing row on conflict
            const achievement = requireMutation(
              (
                await ctx.db
                  .insert(achievementsInAchievement)
                  .values({ name })
                  .onConflictDoUpdate({ set: { name }, target: achievementsInAchievement.name })
                  .returning()
              )[0],
              Operation.Create,
              DatabaseEntityType.Achievement,
              name,
            );
            // The increment is done in SQL so concurrent mutations each claim a distinct amount instead of
            // Overwriting one another with a read-then-write. setWhere freezes an already unlocked achievement,
            // And its empty RETURNING is the short-circuit that keeps a completed achievement from re-emitting
            // The unlock instant is bound from here as epoch milliseconds, the form the column stores, not read from
            // The database clock
            const now = new Date();
            const [userAchievement] = await ctx.db
              .insert(userAchievementsInAchievement)
              .values({
                achievementId: achievement.id,
                amount: incrementAmount,
                unlockedAt: incrementAmount >= amount ? now : undefined,
                userId,
              })
              .onConflictDoUpdate({
                set: {
                  ...applyCounterDelta(userAchievementsInAchievement.amount, incrementAmount),
                  unlockedAt: sql`CASE WHEN ${userAchievementsInAchievement.amount} + ${incrementAmount} >= ${amount} THEN ${now.getTime()} ELSE NULL END`,
                },
                setWhere: isNull(userAchievementsInAchievement.unlockedAt),
                target: [userAchievementsInAchievement.userId, userAchievementsInAchievement.achievementId],
              })
              .returning();
            if (!userAchievement) return;

            updatedUserAchievements.push({ ...userAchievement, achievement });
          }).match(noop, (error) => {
            console.error(`Failed to process achievement "${name}" for path "${path}" and user "${userId}":`, error);
          }),
        ),
    );

    if (updatedUserAchievements.length > 0)
      await callUserObjects([userId], (userObject) => userObject.updateAchievement(updatedUserAchievements));
  }).match(noop, (error) => {
    console.error(`Failed to process achievements for path "${path}" and user "${userId}":`, error);
  });

  return result;
});
