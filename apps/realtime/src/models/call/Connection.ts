import type { participants } from "@esposter/db-schema";

// A joined connection as the server knows it, its session included
export type Connection = Pick<typeof participants.$inferSelect, "id" | "sessionId" | "userId">;
