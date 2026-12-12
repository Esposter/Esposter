// @vitest-environment nuxt
import { WebpageEditor } from "#shared/models/webpageEditor/data/WebpageEditor";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceWebpageView from "#src/components/Resource/Webpage/View.vue";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { assert, describe, expect, test } from "vitest";

// The head entries the page sets are read by the name of the meta each one carries.
// They are not read by the order unhead keeps them in.
const readMetasNamed = (metaName: string) => {
  const head = injectHead();
  assert.exists(head);
  return Array.from(head.entries.values(), ({ input }) => input)
    .flatMap((input) =>
      input && typeof input === "object" && "meta" in input && Array.isArray(input.meta) ? input.meta : [],
    )
    .filter((meta) => typeof meta === "object" && meta !== null && "name" in meta && meta.name === metaName);
};

describe("resourceWebpageView", () => {
  const { trpcMsw } = setupMswTrpc();
  const id = v7();
  const name = "";
  const mockPublishedWebpage = (content: WebpageEditor) => {
    trpcMsw.webpage.readPublishedResourceContent.query(() => ({ content, name }));
  };

  test("a page hidden from search tells crawlers not to list it", async () => {
    expect.hasAssertions();

    mockPublishedWebpage(new WebpageEditor({ isIndexable: false }));
    await mountSuspendedInHost(ResourceWebpageView, { props: { id } });
    await flushPromises();

    expect(readMetasNamed("robots")).toStrictEqual([{ content: "noindex", name: "robots" }]);
  });

  test("a page that is listed carries no robots directive", async () => {
    expect.hasAssertions();

    mockPublishedWebpage(new WebpageEditor({ isIndexable: true }));
    await mountSuspendedInHost(ResourceWebpageView, { props: { id } });
    await flushPromises();

    expect(readMetasNamed("robots")).toStrictEqual([]);
  });

  test("a blank share description sets no description meta", async () => {
    expect.hasAssertions();

    mockPublishedWebpage(new WebpageEditor({ description: " " }));
    await mountSuspendedInHost(ResourceWebpageView, { props: { id } });
    await flushPromises();

    expect(readMetasNamed("description")).toStrictEqual([]);
  });
});
