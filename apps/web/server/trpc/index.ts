import { inferTopicsMiddleware } from "#server/trpc/middleware/inferTopicsMiddleware";
import { trpc } from "#server/trpc/trpc";

export const middleware = trpc.middleware;
export const router = trpc.router;
// Every procedure infers its live topics from the statements it awaits, unless it declares why it has none
// (`staticReason`)
export const publicProcedure = trpc.procedure.use(inferTopicsMiddleware);
export const createCallerFactory = trpc.createCallerFactory;
