import type { TRPCRouter } from "#server/trpc/routers/index";
import type { TRPCLink } from "@trpc/client";

import { ALERTED_ERROR_CODES } from "#src/services/trpc/constants";
import { useAlertStore } from "#src/store/alert";
import { getSynchronizedFunction, RoutePath } from "@esposter/shared";
import { observable } from "@trpc/server/observable";

export const errorLink: TRPCLink<TRPCRouter> =
  () =>
  ({ next, op }) =>
    observable((observer) => {
      const unsubscribe = next(op).subscribe({
        complete: () => {
          observer.complete();
        },
        error: getSynchronizedFunction(async (error) => {
          observer.error(error);
          if (!error.data) return;

          const alertStore = useAlertStore();
          const { createAlert } = alertStore;

          if (ALERTED_ERROR_CODES.has(error.data.code)) createAlert(error.message, "error");
          // UNAUTHORIZED is a caller with no session, so it goes to login. A background operation is no caller's own
          // Navigation, so it alerts instead of moving the user
          else if (error.data.code === "UNAUTHORIZED") {
            if (op.context.isBackground) createAlert(error.message, "error");
            else await navigateTo(RoutePath.Login);
          }
        }),
        next: (value) => {
          observer.next(value);
        },
      });
      return unsubscribe;
    });
