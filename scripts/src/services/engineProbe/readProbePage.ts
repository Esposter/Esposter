import type { Page } from "playwright";

// A failed module or an uncaught exception can prevent the page from ever publishing its report.
export const readProbePage = async (page: Page, origin: string, outlines: boolean, tier?: string) => {
  const messages: string[] = [];
  const failure = Promise.withResolvers<string>();
  page.on("pageerror", (error) => {
    failure.resolve(error.message);
  });
  page.on("response", (response) => {
    if (response.status() >= 400 && response.request().resourceType() === "script")
      failure.resolve(`HTTP ${response.status()} loading ${response.url()}`);
  });
  page.on("requestfailed", (request) => {
    if (request.resourceType() === "script")
      failure.resolve(`${request.failure()?.errorText ?? "Failed to load"} ${request.url()}`);
  });
  page.on("console", (message) => {
    if (messages.length < 5 && (message.type() === "error" || message.type() === "warning"))
      messages.push(message.text());
  });
  const url = new URL(origin);
  if (!outlines) url.searchParams.set("outlines", "false");
  if (tier !== undefined) url.searchParams.set("tier", tier);
  await page.goto(url.href, { waitUntil: "commit" });
  const ready = await Promise.race([
    failure.promise,
    page.waitForFunction(() => "probe" in window, undefined, { timeout: 120_000 }),
  ]);
  if (typeof ready === "string") return { error: ready, messages };
  const result = await page.evaluate<Record<string, unknown>>("window.probe");
  return { ...result, messages };
};
