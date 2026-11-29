import { TEST_FILENAME } from "#modules/constants.test";
import { createNuxt } from "#modules/createNuxt.test";
import devSession from "#modules/devSession";
import { DEV_SESSION_ROUTE } from "#server/services/devSession/constants";
import { join } from "node:path";
import { addServerHandler } from "nuxt/kit";
import { describe, expect, test, vi } from "vitest";

vi.mock(import("nuxt/kit"), async (importOriginal) => ({
  ...(await importOriginal()),
  addServerHandler: vi.fn<typeof addServerHandler>(),
}));

describe("devSession", () => {
  // The module reads of Nuxt whether it runs under `nuxt dev` and where the server directory is
  const serverDir = TEST_FILENAME;
  const createDevSessionNuxt = (isDevelopment: boolean) =>
    createNuxt<Parameters<typeof devSession>[1]>(isDevelopment, serverDir);

  test("a production build carries no session route", async () => {
    expect.hasAssertions();

    await devSession({}, createDevSessionNuxt(false));

    expect(addServerHandler).not.toHaveBeenCalled();
  });

  test("registers the session route under nuxt dev", async () => {
    expect.hasAssertions();

    await devSession({}, createDevSessionNuxt(true));

    expect(addServerHandler).toHaveBeenCalledExactlyOnceWith({
      handler: join(serverDir, "services", "devSession", "postDevSession.ts"),
      method: "post",
      route: DEV_SESSION_ROUTE,
    });
  });
});
