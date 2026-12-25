import { getLinkPreviewResponse } from "#src/services/message/getLinkPreviewResponse";
import { getLinkPreview } from "link-preview-js/mobile";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

vi.mock(import("link-preview-js/mobile"), { spy: true });

describe(getLinkPreviewResponse, () => {
  const href = "https://example.com/";
  const title = "title";

  beforeEach(() => {
    const response = new Response(`<meta property="og:title" content="${title}">`, {
      headers: { "content-type": "text/html" },
    });
    // A constructed response has no url, and the library resolves the page's own links against it
    Object.defineProperty(response, "url", { value: href });
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>(() => Promise.resolve(response)),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  // The library validates the resolved address of the link and of every redirect only when no resolver is passed, so a
  // Second argument here would switch the loopback, private and metadata blocks off
  test("the library is asked for the link alone, which keeps its private address block on", async () => {
    expect.hasAssertions();

    await getLinkPreviewResponse(`<a href="${href}"></a>`);

    expect(getLinkPreview).toHaveBeenCalledExactlyOnceWith(href);
  });

  // An override puts the library's HTML parser on a newer major than it asks for, which no type check covers
  test("a linked page's title is read from its markup", async () => {
    expect.hasAssertions();

    const linkPreview = await getLinkPreviewResponse(`<a href="${href}"></a>`);

    expect(linkPreview).toStrictEqual({
      author: undefined,
      charset: null,
      contentType: "text/html",
      description: undefined,
      favicons: [`${href}favicon.ico`],
      images: [],
      mediaType: "website",
      siteName: undefined,
      title,
      url: href,
      videos: [],
    });
  });
});
