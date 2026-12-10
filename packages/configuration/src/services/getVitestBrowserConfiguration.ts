import type { ViteUserConfig } from "vitest/config";

import { checkVisualUpdate } from "#src/services/checkVisualUpdate";
import { COMPONENTS_DIRECTORY, SOURCE_DIRECTORY_NAME } from "#src/services/constants";
import { readApprovedImageNames } from "#src/services/readApprovedImageNames";
import { playwright } from "@vitest/browser-playwright";
import { join } from "node:path";

type BrowserConfiguration = NonNullable<NonNullable<ViteUserConfig["test"]>["browser"]>;
// Edge rasterizes a page on the GPU by default, and there an anti-aliased edge or a gradient's dither differs by a
// Level between captures of one frame, which a pixel-exact update refuses. The CPU rasterizer gives the same pixels
// Every capture, and this flag leaves the compositor on the GPU
const DISABLE_GPU_RASTERIZATION = "--disable-gpu-rasterization";
// A hosted Linux runner has no Edge and no GPU: the browser Playwright installs draws WebGL on ANGLE's SwiftShader
// software rasterizer, which these flags name rather than leave to the fallback. Edge is the machine's own browser
// everywhere else, so only Linux changes
const IS_LINUX = process.platform === "linux";
const SOFTWARE_GL_ARGUMENTS = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"];
// The browser suite's own options: the machine's Edge, headless, at the viewport its screens are drawn at, and each
// Screenshot kept beside its component as a test is, so a member sets only what differs from one to the next. An update
// (`-u` or `--update`, or the environment variable a suite names as `updateEnvironmentVariable`) compares every pixel
// Exactly, so the image it writes is the render: the default comparison passes a drift below pixelmatch's threshold,
// And an update only rewrites a comparison that fails. The same argument also gives the define that sets
// `IS_VISUAL_UPDATE` for the suite's own tests, so the flag the options take and the one the tests read cannot come
// Apart
export const getVitestBrowserConfiguration = (
  viewport: { height: number; width: number },
  { updateEnvironmentVariable }: { updateEnvironmentVariable?: string } = {},
): { browser: BrowserConfiguration; define: { IS_VISUAL_UPDATE: string } } => {
  const isUpdating = checkVisualUpdate(updateEnvironmentVariable);
  const browser: BrowserConfiguration = {
    enabled: true,
    expect: {
      toMatchScreenshot: {
        resolveScreenshotPath: ({ arg, ext, root }) => {
          const screenshotPath = join(root, SOURCE_DIRECTORY_NAME, COMPONENTS_DIRECTORY, `${arg}${ext}`);
          const approvedImageNames = readApprovedImageNames(screenshotPath);
          // A screen has one approved image, so a second one, such as an earlier platform's, fails the run and names
          // The screen
          if (approvedImageNames.length > 1)
            /* oxlint-disable-next-line error-handling/no-bare-error -- runtime: this package builds before
               `@esposter/shared`, so it cannot import its error */
            throw new Error(`${arg} has more than one approved image: ${approvedImageNames.join(", ")}`);

          return screenshotPath;
        },
      },
    },
    // The captures a suite takes for its own checks are not images, so they stay out of the suite's folders, in
    // `node_modules`, which git ignores
    headless: true,
    instances: [{ browser: "chromium" }],
    provider: playwright({
      launchOptions: {
        args: IS_LINUX ? [DISABLE_GPU_RASTERIZATION, ...SOFTWARE_GL_ARGUMENTS] : [DISABLE_GPU_RASTERIZATION],
        ...(IS_LINUX ? {} : { channel: "msedge" }),
      },
    }),
    screenshotDirectory: "node_modules/.vitest/screenshots",
    viewport,
  };
  if (isUpdating)
    browser.expect = {
      toMatchScreenshot: { ...browser.expect?.toMatchScreenshot, comparatorOptions: { threshold: 0 } },
    };
  return { browser, define: { IS_VISUAL_UPDATE: JSON.stringify(isUpdating) } };
};
