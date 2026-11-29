import type { RequestEvent } from "nuxt/server";

import { describe } from "vitest";

export const createSocketEvent = (url: string, params?: Record<string, string>) =>
  ({
    context: { params },
    req: new Request(url, { headers: { Upgrade: "websocket" } }),
    res: { headers: new Headers() },
    url: new URL(url),
  }) as unknown as RequestEvent;

describe.todo("createSocketEvent");
