import type { Nuxt, ViteConfig } from "nuxt/schema";

import { BUILD_ASSETS_DIRECTORY } from "#configuration/constants";
import { TOLERATED_BUILD_WARNINGS, vite, viteHooks } from "#configuration/vite";
import { runInNewContext } from "node:vm";
import { assert, describe, expect, test, vi } from "vitest";

// Runs the hook's `vite:extend` over a config, as Nuxt does for the app's build folder
const runViteExtend = async (config: ViteConfig) => {
  const extend = viteHooks?.["vite:extend"];
  assert.exists(extend);
  await extend({
    config,
    entry: "",
    nuxt: { options: { app: { buildAssetsDir: `/${BUILD_ASSETS_DIRECTORY}/` } } } as Nuxt,
  } as Parameters<typeof extend>[0]);
};

// The build's log hook, which a warning is passed through or refused by
const readOnLog = () => {
  const onLog = vite.build?.rolldownOptions?.onLog;
  assert.exists(onLog);
  return onLog;
};

describe("vite", () => {
  test.each(TOLERATED_BUILD_WARNINGS)("passes a tolerated %o warning through as a warning", (tolerated) => {
    expect.hasAssertions();

    const onLog = readOnLog();
    const handler = vi.fn<Parameters<typeof onLog>[2]>();
    const log = { message: "", ...tolerated };
    onLog("warn", log, handler);

    expect(handler).toHaveBeenCalledExactlyOnceWith("warn", log);
  });

  test("throws on a warning outside the tolerated list", () => {
    expect.hasAssertions();

    const onLog = readOnLog();
    const handler = vi.fn<Parameters<typeof onLog>[2]>();

    expect(() => {
      onLog("warn", { code: "CIRCULAR_DEPENDENCY", message: "a cycle" }, handler);
    }).toThrowErrorMatchingInlineSnapshot(
      `[Error: A build warning outside TOLERATED_BUILD_WARNINGS fails the build: [CIRCULAR_DEPENDENCY] a cycle]`,
    );
  });

  test("reports the chunk optimization warning in Nitro and rejects it in the client build", () => {
    expect.hasAssertions();

    const nitroOnLog = vite.environments?.nitro?.build?.rolldownOptions?.onLog;
    assert.exists(nitroOnLog);
    const handler = vi.fn<Parameters<typeof nitroOnLog>[2]>();
    const log = { code: "INEFFECTIVE_CHUNK_OPTIMIZATION", message: "The chunk graph starts with a cycle" };

    nitroOnLog("warn", log, handler);

    expect(handler).toHaveBeenCalledExactlyOnceWith("warn", log);
    expect(() => {
      readOnLog()("warn", log, handler);
    }).toThrowErrorMatchingInlineSnapshot(
      `[Error: A build warning outside TOLERATED_BUILD_WARNINGS fails the build: [INEFFECTIVE_CHUNK_OPTIMIZATION] The chunk graph starts with a cycle]`,
    );
  });

  test.each([
    ["a call background's svg", "assets/message/room/call/backgrounds/aurora.svg", false],
    ["an app's svg", "assets/icons/anime.svg", undefined],
  ])("resolves the inline decision for %s to %s", (_name, path, expected) => {
    expect.hasAssertions();

    const assetsInlineLimit = vite.build?.assetsInlineLimit;
    assert(typeof assetsInlineLimit === "function");

    expect(assetsInlineLimit(path, Buffer.from(""))).toBe(expected);
  });
});

describe("viteHooks", () => {
  const filename = "_nuxt/Cursor.DfOkTuEE.png";
  const baseContext = { hostId: "", hostType: "js", ssr: false, type: "asset" } as const;
  // The URL Nuxt's own resolver gives, so a test sees whether the hook answered or handed the asset back to Nuxt
  const nuxtUrl = { relative: true };
  const extendConfig = async () => {
    const renderBuiltUrl = vi.fn<NonNullable<NonNullable<ViteConfig["experimental"]>["renderBuiltUrl"]>>(() => nuxtUrl);
    const config: ViteConfig = { experimental: { renderBuiltUrl } };
    await runViteExtend(config);
    const extendedRenderBuiltUrl = config.experimental?.renderBuiltUrl;
    assert.exists(extendedRenderBuiltUrl);
    return extendedRenderBuiltUrl;
  };

  // A client chunk's imported asset resolved against the chunk is an absolute URL where the server render writes it
  // Root-relative, so every server-rendered image of one hydrated as a mismatch
  test("resolves a client chunk's imported asset through the build assets helper, as the server does", async () => {
    expect.hasAssertions();

    const renderBuiltUrl = await extendConfig();
    const rendered = renderBuiltUrl(filename, baseContext);
    assert.isObject(rendered);
    assert.property(rendered, "runtime");
    const resolveAsset = (scope: { __buildAssetsURL?: (file: string) => string }) =>
      runInNewContext((rendered as { runtime: string }).runtime, { globalThis: scope });

    expect(resolveAsset({ __buildAssetsURL: (file) => `https://cdn.test/${file}` })).toBe(
      "https://cdn.test/Cursor.DfOkTuEE.png",
    );
  });

  // A worker never loads Nuxt's entry, so the helper is not defined there and its chunk's asset still resolves
  test("resolves a worker chunk's imported asset to the build folder, where the helper is not defined", async () => {
    expect.hasAssertions();

    const rendered = (await extendConfig())(filename, baseContext);
    assert.property(rendered, "runtime");

    expect(runInNewContext((rendered as { runtime: string }).runtime, { globalThis: {} })).toBe(
      `/${BUILD_ASSETS_DIRECTORY}/Cursor.DfOkTuEE.png`,
    );
  });

  test.each([
    ["the server's asset", { ...baseContext, ssr: true }],
    ["a stylesheet's asset", { ...baseContext, hostType: "css" }],
    ["a public file", { ...baseContext, type: "public" }],
  ] as const)("leaves %s to Nuxt", async (_name, context) => {
    expect.hasAssertions();

    expect((await extendConfig())(filename, context)).toBe(nuxtUrl);
  });
});

// Nuxt names each bundled file under its build folder, from the chunk's name and a content hash
const nuxtAssetFileNames = (asset: { names: string[] }) => `_nuxt/${asset.names[0]}.[hash].[ext]`;

describe("viteHooks assetFileNames", () => {
  test.each([
    [
      "a visual scene's texture",
      "roughness",
      "assets/visual/textures/roughness.jpeg",
      "_nuxt/engine/roughness.[hash].[ext]",
    ],
    ["an app asset", "anime", "assets/icons/anime.svg", "_nuxt/anime.[hash].[ext]"],
  ])(
    "names %s under the build folder, with an engine's under the engine folder",
    async (_name, chunkName, path, expected) => {
      expect.hasAssertions();

      const config: ViteConfig = { build: { rolldownOptions: { output: { assetFileNames: nuxtAssetFileNames } } } };
      await runViteExtend(config);
      const output = config.build?.rolldownOptions?.output;
      assert.exists(output);
      assert(!Array.isArray(output));
      const { assetFileNames } = output;
      assert(typeof assetFileNames === "function");

      expect(assetFileNames({ names: [chunkName], originalFileNames: [path], source: "", type: "asset" })).toBe(
        expected,
      );
    },
  );
});
