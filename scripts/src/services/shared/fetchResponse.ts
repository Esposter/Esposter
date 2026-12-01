import { FETCH_TIMEOUT_MS } from "#src/services/shared/constants";
import { omitUndefined } from "@esposter/shared";

interface FetchResponseOptions {
  body?: string | undefined;
  headers?: Record<string, string> | undefined;
  method?: string;
  timeoutMs?: number | undefined;
}

/**
 * Every request a script makes, bounded in one place: a fetch with no timeout hangs a release run on a registry that
 * stopped answering. A large download passes a longer bound, and a registry asking for a token takes it as a header.
 * The Response comes back whatever its status, for a caller that reads one status as an answer rather than a refusal.
 * Its Body is read unbounded only by the trusted readers of our own R2 objects, which the runtime-efficiency skill's
 * "Bound What an outside host can send" section names; an outside body is read through `fetchOk`, or through
 * `readBoundedResponse` where a caller keeps the response.
 */
export const fetchResponse = (
  url: string,
  { body, headers, method, timeoutMs = FETCH_TIMEOUT_MS }: FetchResponseOptions = {},
): Promise<Response> =>
  // The one request of this tree, which the ban routes every other through.
  // oxlint-disable-next-line no-restricted-globals -- exception: request of this tree
  fetch(url, { ...omitUndefined({ body, headers, method }), signal: AbortSignal.timeout(timeoutMs) });
