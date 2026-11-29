import { TRPCError } from "@trpc/server";
import { describe } from "vitest";

// The rejection a suite answers a procedure with when only the fact that it failed matters, never its code or message
export const TEST_TRPC_ERROR = new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: " " });

describe.todo("constants");
