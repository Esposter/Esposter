// A grade of the game's own that a sky of the world is shown through: the one it sets over a place, by the place
export const GradeId = { SnezhnogradStreets: "SnezhnogradStreets" } as const;
export type GradeId = (typeof GradeId)[keyof typeof GradeId];
