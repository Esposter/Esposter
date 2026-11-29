import type { TRPCRouter } from "#server/trpc/routers/index";
import type { Operation, TRPCLink } from "@trpc/client";

import { observable, observableToPromise } from "@trpc/server/observable";
import { describe } from "vitest";

// Runs an operation through a link whose next answers with a response carrying the headers, and resolves its result
export const runLinkWithResponse = (link: ReturnType<TRPCLink<TRPCRouter>>, op: Operation, headers: Headers) =>
  observableToPromise(
    link({
      next: () =>
        observable((observer) => {
          observer.next({ context: { response: new Response(null, { headers }) }, result: { data: true } });
          observer.complete();
        }),
      op,
    }),
  );

describe.todo("runLinkWithResponse");
