import type { ModuleOptions } from "#src/models/ModuleOptions";
import type { Middleware } from "nitro/h3";

import allowedMethodsRestricter from "#src/runtime/server/middleware/allowedMethodsRestricter";
import corsHandler from "#src/runtime/server/middleware/corsHandler";
import csrf from "#src/runtime/server/middleware/csrf";
import rateLimiter from "#src/runtime/server/middleware/rateLimiter";
import requestSizeLimiter from "#src/runtime/server/middleware/requestSizeLimiter";
import { APP_SECURITY_OPTIONS, MINIMAL_SECURITY_OPTIONS } from "#src/runtime/server/middleware/serverChain.fixture";
import { setSecurityRouteMatcher } from "#src/runtime/services/securityRouteMatcher";
import { SERVER_MIDDLEWARE_OPTIONS } from "#src/services/constants";
import { getDefaultModuleOptions } from "#src/services/getDefaultModuleOptions";
import { mergeModuleOptions } from "#src/services/mergeModuleOptions";
import { parseModuleOptions } from "#src/services/parseModuleOptions";
import { BENCHMARK_RUN_OPTIONS } from "@esposter/shared-node/bench";
import { H3Event } from "nitro/h3";
import { describe, test } from "vitest";

const DEV_SERVER_URL = "http://localhost:3000";
const REQUEST_URL = `${DEV_SERVER_URL}/docs/section-1`;
const RUN_OPTIONS = { ...BENCHMARK_RUN_OPTIONS, iterations: 2000, warmupIterations: 200 };

const SERVER_MIDDLEWARE: Record<(typeof SERVER_MIDDLEWARE_OPTIONS)[number], Middleware> = {
  allowedMethodsRestricter,
  corsHandler,
  csrf,
  rateLimiter,
  requestSizeLimiter,
};

// The handlers module.ts registers for these options, in the order it registers them.
// Each sits behind the option that enables it, so a disabled feature adds nothing to the chain.
// Basic auth is left out: it is registered only with credentials, which neither configuration sets.
const getServerChain = (options: ModuleOptions): Middleware[] =>
  SERVER_MIDDLEWARE_OPTIONS.filter((option) => options[option]).map((option) => SERVER_MIDDLEWARE[option]);

const runServerChain = async (chain: Middleware[]): Promise<void> => {
  const event = new H3Event(new Request(REQUEST_URL));
  /* oxlint-disable-next-line sequential-loops/no-await-in-loop -- Order is the contract: each one answers before the
     next runs */
  for (const middleware of chain) await middleware(event, () => undefined);
};

// The module's options for a consumer's overrides, with the route table the module resolves at startup.
// The chain is what those options register.
const setUpServerChain = (overrides: Partial<ModuleOptions>): Middleware[] => {
  const options = parseModuleOptions(
    mergeModuleOptions(getDefaultModuleOptions(false, DEV_SERVER_URL, false), overrides),
  );
  setSecurityRouteMatcher({ "/**": options });
  return getServerChain(options);
};

// One request through each configuration's chain.
// The native task is the event alone, so the cost of the handlers reads above it.
describe("server middleware chain", () => {
  test("the app's options", async ({ bench }) => {
    const chain = setUpServerChain(APP_SECURITY_OPTIONS);

    await bench.compare(
      bench("native — creating the event alone", () => new H3Event(new Request(REQUEST_URL))),
      bench("a request through the app's chain", () => runServerChain(chain)),
      RUN_OPTIONS,
    );
  });

  test("most features off", async ({ bench }) => {
    const chain = setUpServerChain(MINIMAL_SECURITY_OPTIONS);

    await bench.compare(
      bench("native — creating the event alone", () => new H3Event(new Request(REQUEST_URL))),
      bench("a request through a chain with most features off", () => runServerChain(chain)),
      RUN_OPTIONS,
    );
  });
});
