import { execFileSync } from "@esposter/shared-node/child-process";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

describe("gameButton server build", () => {
  // Plain Node, not Vitest: the child imports the package by its own name, so the `node` export condition resolves its
  // Server build, the one a Node server renders. It runs from the package folder, where its name resolves to it
  const PACKAGE_DIRECTORY = join(import.meta.dirname, "..", "..", "..");
  const RENDER_SCRIPT = `
const { GameButton } = await import("genshin-interface");
const { createSSRApp, h } = await import("vue");
const { renderToString } = await import("vue/server-renderer");
process.stdout.write(await renderToString(createSSRApp({ render: () => h(GameButton, { kind: "Disc", tip: "" }) })));
`;

  test("plain Node renders the package's button to a string", () => {
    expect.hasAssertions();

    const markup = execFileSync(process.execPath, ["--input-type=module", "--eval", RENDER_SCRIPT], {
      cwd: PACKAGE_DIRECTORY,
      encoding: "utf8",
    });

    expect(markup).toBe(
      '<button data-kind="Disc" type="button" class="game-button" style="--v50a26dda:100ms;--v9ff53f08:50ms;--v170b8455:#d3bc8e;--v6ba429e6:#ece5d8;--v745b3d31:#3b4354;--v4008be89:rgb(255 255 255 / 0.3);--v3f96e382:rgb(255 255 255 / 0.2);--v4326f484:200ms;--v207bfd55:167ms;--v774859bb:cubic-bezier(0.333, 0, 0.667, 1);--v88c6f2c6:#ffeab4;--v313c46b2:#d6cdb8;--v423ca05e:rgb(0 0 0 / 0.26);--v04cf15d2:rgb(255 255 255 / 0.85);--v38f827d9:#3b4255;" data-v-36f671c8><!--[--><!--]--><!----></button>',
    );
  });
});
