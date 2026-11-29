import { createNuxt } from "#modules/createNuxt.test";
import serveGenshinExtractions from "#modules/serveGenshinExtractions";
import { Environment } from "#shared/models/environment/Environment";
import { GENSHIN_SCENE_EXPORT_BASE_URL } from "#shared/services/genshin/constants";
import { join } from "node:path";
import { addServerHandler } from "nuxt/kit";
import { describe, expect, test, vi } from "vitest";

vi.mock(import("nuxt/kit"), async (importOriginal) => ({
  ...(await importOriginal()),
  addServerHandler: vi.fn<typeof addServerHandler>(),
}));

// The module reads nothing of Nuxt but whether it runs under `nuxt dev` and where the server's directory is
const createServeNuxt = (isDevelopment: boolean) =>
  createNuxt<Parameters<typeof serveGenshinExtractions>[1]>(isDevelopment, "");

describe("serveGenshinExtractions", () => {
  test("the app's server serves no game asset", async () => {
    expect.hasAssertions();

    await serveGenshinExtractions({}, createServeNuxt(false));

    expect(addServerHandler).not.toHaveBeenCalled();
  });

  test("registers the scene exports' route under nuxt dev", async () => {
    expect.hasAssertions();

    await serveGenshinExtractions({}, createServeNuxt(true));

    expect(addServerHandler).toHaveBeenCalledExactlyOnceWith({
      handler: join(Environment.Development, "genshinSceneExports.ts"),
      method: "get",
      route: `${GENSHIN_SCENE_EXPORT_BASE_URL}/**`,
    });
  });
});
