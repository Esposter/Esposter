import type { ProcedureResolverOptions } from "#src/internal/models/ProcedureResolverOptions";
import type { SubscriptionRegistration } from "#src/internal/models/SubscriptionRegistration";
import type { TRPCProcedureType } from "@trpc/server";

export type ProcedureRegistration =
  | {
      resolver: (options: ProcedureResolverOptions<unknown, unknown>) => unknown;
      type: Exclude<TRPCProcedureType, "subscription">;
    }
  | SubscriptionRegistration;
