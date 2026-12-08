import type { Browser, BrowserContextOptions } from "playwright";

import { BUILD_ASSETS_DIRECTORY } from "#configuration/constants";
import {
  HYDRATED_BINDING,
  HYDRATION_MESSAGE_REGEX,
  HYDRATION_TIMEOUT_MS,
  MISSING_BUILD_FILE_DELAY_MS,
} from "#scripts/hydration/constants";
import { observeHydration } from "#scripts/hydration/observeHydration";
import { getResultAsync } from "@esposter/shared";
import { setTimeout } from "node:timers/promises";

// One load of a page in a context of its own, so pages run side by side: each awaits its own hydration event
const loadPage = async (
  browser: Browser,
  device: BrowserContextOptions,
  location: string,
  storageState?: BrowserContextOptions["storageState"],
) => {
  const context = await browser.newContext(storageState ? { ...device, storageState } : device);
  const page = await context.newPage();
  const messages: string[] = [];
  page.on("console", (message) => {
    if (HYDRATION_MESSAGE_REGEX.test(message.text())) messages.push(message.text());
  });
  // What a page that stalls leaves behind, kept only to be named beside a failure: a chunk that 404s, a request the
  // Network drops, a script that throws or a renderer that dies each ends in the same "never finished hydrating"
  const diagnostics: string[] = [];
  page.on("pageerror", (error) => {
    diagnostics.push(`page error: ${error.message}`);
  });
  page.on("crash", () => {
    diagnostics.push("the page crashed");
  });
  page.on("requestfailed", (request) => {
    diagnostics.push(`request failed: ${request.url()} ${request.failure()?.errorText ?? ""}`);
  });
  let isBuildFileMissing = false;
  page.on("response", (response) => {
    if (response.status() === 404 && new URL(response.url()).pathname.startsWith(`/${BUILD_ASSETS_DIRECTORY}/`))
      isBuildFileMissing = true;
    if (response.status() >= 400) diagnostics.push(`answered ${response.status()}: ${response.url()}`);
  });
  const { promise, resolve } = Promise.withResolvers<boolean>();
  await page.exposeFunction(HYDRATED_BINDING, () => {
    resolve(true);
  });
  await page.addInitScript(observeHydration, HYDRATED_BINDING);
  const timeout = new AbortController();
  // Hydration is the event awaited below, so the navigation resolves on its first response: waiting for `load` lets one
  // Stalled subresource throw a 30s navigation timeout that skips the diagnostics, where the hydration timeout names it
  // A navigation that fails never hydrates, so it is named in the diagnostics and the hydration wait is skipped
  const isNavigated = await getResultAsync(() => page.goto(location, { waitUntil: "commit" })).match(
    () => true,
    (error) => {
      diagnostics.push(`navigation failed: ${error.message}`);
      return false;
    },
  );
  const isHydrated =
    isNavigated && (await Promise.race([promise, setTimeout(HYDRATION_TIMEOUT_MS, false, { signal: timeout.signal })]));
  timeout.abort();
  await context.close();
  const name = `${location} at ${device.viewport?.width}x${device.viewport?.height}${storageState ? " signed in" : ""}`;
  const isClean = isHydrated && messages.length === 0;
  return {
    failures: [
      ...(isHydrated ? [] : [`${name}: never finished hydrating`]),
      ...messages.map((message) => `${name}: ${message}`),
      ...(isClean ? [] : diagnostics.map((diagnostic) => `${name}: ${diagnostic}`)),
    ],
    isStale: !isClean && isBuildFileMissing,
    name,
  };
};

export const checkPage = async (
  browser: Browser,
  device: BrowserContextOptions,
  location: string,
  storageState?: BrowserContextOptions["storageState"],
) => {
  let load = await loadPage(browser, device, location, storageState);
  if (load.isStale) {
    console.info(`${load.name}: a build file is missing, loading it once more`);
    await setTimeout(MISSING_BUILD_FILE_DELAY_MS);
    load = await loadPage(browser, device, location, storageState);
  }
  console.info(`${load.name}: ${load.failures.length === 0 ? "clean" : "mismatched"}`);
  return load.failures;
};
