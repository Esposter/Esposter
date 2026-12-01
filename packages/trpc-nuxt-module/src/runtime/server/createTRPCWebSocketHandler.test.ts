import type { TRPCWebSocketConnection } from "#src/runtime/server/models/TRPCWebSocketConnection";
import type { AddressInfo } from "node:net";

import { createTRPCWebSocketHandler } from "#src/runtime/server/createTRPCWebSocketHandler";
import { createTRPCClient, createWSClient, routerType, wsLink } from "@trpc/client";
import { initTRPC, TRPCError } from "@trpc/server";
import crossws from "crossws/adapters/node";
import { once } from "node:events";
import { createServer } from "node:http";
import { afterAll, beforeAll, describe, expect, test, vi } from "vitest";

describe(createTRPCWebSocketHandler, () => {
  const t = initTRPC.context<{ url?: string | undefined }>().create();
  const router = t.router({
    // A subscription is an AsyncIterable, which only an async generator yields.
    // oxlint-disable-next-line require-await -- runtime: the generator yields without awaiting
    count: t.procedure.subscription(async function* () {
      yield 0;
    }),
  });
  let openedConnection = Promise.withResolvers<TRPCWebSocketConnection<{ url?: string | undefined }>>();
  let closedConnection = Promise.withResolvers<TRPCWebSocketConnection<{ url?: string | undefined }>>();
  const { hooks } = createTRPCWebSocketHandler({
    createContext: ({ req }) => ({ url: req.url }),
    onClose: (connection) => {
      closedConnection.resolve(connection);
    },
    onOpen: (connection) => {
      openedConnection.resolve(connection);
    },
    router,
  });
  const webSocketAdapter = crossws({ hooks });
  const server = createServer();
  let url = "";

  beforeAll(async () => {
    await new Promise<void>((resolve) => {
      server.listen(0, () => {
        resolve();
      });
    });
    url = `ws://localhost:${(server.address() as AddressInfo).port}/`;
  });

  afterAll(() => {
    server.close();
  });

  test("#156 streams a subscription over a WebSocket and hands each end of the connection its context", async () => {
    expect.hasAssertions();

    openedConnection = Promise.withResolvers();
    closedConnection = Promise.withResolvers();
    const data = Promise.withResolvers<number>();
    // Node's upgrade listener is a sync slot, so the one upgrade this test drives is taken here and awaited instead
    const upgrade = once(server, "upgrade");
    const webSocketClient = createWSClient({ url });
    const [request, socket, head] = await upgrade;
    await webSocketAdapter.handleUpgrade(request, socket, head);
    const client = createTRPCClient({
      router: routerType<typeof router>(),
      links: [wsLink({ client: webSocketClient })],
    });
    client.count.subscribe(undefined, {
      onData: (value) => {
        data.resolve(value);
      },
    });

    await expect(data.promise).resolves.toBe(0);
    expect((await openedConnection.promise).context).toStrictEqual({ url: "/" });

    await webSocketClient.close();

    expect((await closedConnection.promise).context).toStrictEqual({ url: "/" });
  });

  // A context that fails is answered and closed as tRPC does it, and its onOpen never runs. The rejection must not
  // Escape the open hook, which crossws never awaits
  test.each([
    ["rejects", () => Promise.reject(new TRPCError({ code: "UNAUTHORIZED", message: " " }))],
    [
      "throws",
      () => {
        throw new TRPCError({ code: "UNAUTHORIZED", message: " " });
      },
    ],
  ])("a context that %s closes its peer and opens no connection", async (_label, createContext) => {
    expect.hasAssertions();

    const onOpen = vi.fn<(connection: TRPCWebSocketConnection<{ url?: string | undefined }>) => void>();
    const { hooks: failingHooks } = createTRPCWebSocketHandler({ createContext, onOpen, router });
    const failingWebSocketAdapter = crossws({ hooks: failingHooks });
    const closed = Promise.withResolvers<void>();
    const socket = new WebSocket(url);
    socket.addEventListener("close", () => {
      closed.resolve();
    });
    const upgrade = once(server, "upgrade");
    const [request, upgradeSocket, head] = await upgrade;

    await failingWebSocketAdapter.handleUpgrade(request, upgradeSocket, head);
    await closed.promise;

    expect(onOpen).not.toHaveBeenCalled();
  });
});
