import { describe, vi } from "vitest";

// A suite that never names a session reads a signed-out one, in the shape of the call it made
export const useSession = vi.fn<(fetcher?: unknown) => unknown>((fetcher) =>
  fetcher === undefined ? ref({ data: null }) : { data: ref<null>(null) },
);

describe.todo("useSession");
