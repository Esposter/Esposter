// @vitest-environment nuxt
import type { TRPCRouter } from "#server/trpc/routers/index";

import { DEVICE_ID_HEADER } from "#shared/services/realtime/constants";
import { getDeviceId } from "#src/services/realtime/getDeviceId";
import { createHttpBatchingLink } from "#src/services/trpc/createHttpBatchingLink";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { createTRPCClient, routerType } from "@trpc/client";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";

const serveCounts = (ids: string[]) => ids.map((id) => ({ commentCount: 0, id, likeCount: 0, version: 0 }));

describe(createHttpBatchingLink, () => {
  const { server, trpcMsw } = setupMswTrpc();
  const firstPostId = v7();
  const secondPostId = v7();

  test("batches two reads sent in one tick into one request", async () => {
    expect.hasAssertions();

    const requestUrls: string[] = [];
    server.events.on("request:start", ({ request }) => {
      requestUrls.push(request.url);
    });
    trpcMsw.derived.readFields.query(({ input }) => serveCounts(input.keys));
    const client = createTRPCClient({ router: routerType<TRPCRouter>(), links: [createHttpBatchingLink(false)] });
    const [firstCounts, secondCounts] = await Promise.all([
      client.derived.readFields.query({ keys: [firstPostId], table: "post_posts" }),
      client.derived.readFields.query({ keys: [secondPostId], table: "post_posts" }),
    ]);

    expect(requestUrls).toHaveLength(1);
    expect(firstCounts).toStrictEqual(serveCounts([firstPostId]));
    expect(secondCounts).toStrictEqual(serveCounts([secondPostId]));
  });

  // The client a test uses is the test build's, which sends each read as its own request, so a read held open does not
  // Hold the one sent after it. A batched client would answer both as one response, which waits for the held one
  test("a held read does not hold a read sent in the same tick", async () => {
    expect.hasAssertions();

    const heldRead = Promise.withResolvers<void>();
    trpcMsw.derived.readFields.query(async ({ input }) => {
      if (input.keys.includes(firstPostId)) await heldRead.promise;

      return serveCounts(input.keys);
    });
    const { $trpc } = useNuxtApp();
    const firstRead = $trpc.derived.readFields.query({ keys: [firstPostId], table: "post_posts" });
    const secondRead = await $trpc.derived.readFields.query({ keys: [secondPostId], table: "post_posts" });

    expect(secondRead).toStrictEqual(serveCounts([secondPostId]));

    heldRead.resolve();
    await firstRead;
  });

  // The server names the tab a write came from by this header, so the tab's own echo can be left out of its socket
  // Alone
  test("names the tab that sent the request in the device header", async () => {
    expect.hasAssertions();

    const deviceIds: (null | string)[] = [];
    server.events.on("request:start", ({ request }) => {
      deviceIds.push(request.headers.get(DEVICE_ID_HEADER));
    });
    trpcMsw.derived.readFields.query(({ input }) => serveCounts(input.keys));
    const client = createTRPCClient({ router: routerType<TRPCRouter>(), links: [createHttpBatchingLink(false)] });

    await client.derived.readFields.query({ keys: [firstPostId], table: "post_posts" });

    expect(deviceIds).toStrictEqual([getDeviceId()]);
  });
});
