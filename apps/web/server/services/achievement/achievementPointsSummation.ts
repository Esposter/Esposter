import { AchievementDefinitionMap } from "#shared/services/achievement/AchievementDefinitionMap";
import { achievementsInAchievement } from "@esposter/db-schema";
import { sql } from "drizzle-orm";

// Points live in the definition map, not the DB, so the summation reads them from one JSON object.
// That object is keyed by achievement name and bound as a single parameter.
// A CASE with a branch per achievement would bind two parameters for each, past the limit D1 holds a statement to.
// Keeping the aggregation in SQL bounds the result set to one row per user.
const ACHIEVEMENT_POINTS = JSON.stringify(
  Object.fromEntries(Object.entries(AchievementDefinitionMap).map(([name, { points }]) => [name, points])),
);

export const achievementPointsSummation = sql<number>`sum(coalesce(json_extract(${ACHIEVEMENT_POINTS}, '$."' || ${achievementsInAchievement.name} || '"'), 0))`;
