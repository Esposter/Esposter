import { setupPluginSuite } from "#src/services/oxlint/shared/setupPluginSuite.test";
import { describe, expect, test } from "vitest";

describe("postMessage", () => {
  const RULE = "post-message/require-window-target-origin";
  const FIXTURES = [
    // A message to a window names its target origin as the second argument, and a receiver the DOM names as a window is
    // One whichever spelling it takes: a global, a frame's window, or a bare name such as `parent`
    {
      name: "windowWithoutOrigin",
      source: "export const send = (message: number): void => {\n  window.postMessage(message);\n};",
      violations: 1,
    },
    {
      name: "parentWithoutOrigin",
      source: "export const send = (message: number): void => {\n  parent.postMessage(message);\n};",
      violations: 1,
    },
    {
      name: "topWithoutOrigin",
      source: "export const send = (message: number): void => {\n  top.postMessage(message);\n};",
      violations: 1,
    },
    {
      name: "openerWithoutOrigin",
      source: "export const send = (message: number): void => {\n  opener.postMessage(message);\n};",
      violations: 1,
    },
    {
      name: "contentWindowWithoutOrigin",
      source:
        "export const send = (frame: HTMLIFrameElement, message: number): void => {\n  frame.contentWindow?.postMessage(message);\n};",
      violations: 1,
    },
    {
      name: "windowWithOrigin",
      source: `export const send = (message: number): void => {\n  window.postMessage(message, "a");\n};`,
      violations: 0,
    },
    {
      name: "windowWithOptions",
      source: `export const send = (message: number): void => {\n  window.postMessage(message, { targetOrigin: "a" });\n};`,
      violations: 0,
    },
    // A spread may carry the origin, so a call that spreads its arguments is not read as one without it
    {
      name: "windowSpreadArguments",
      source: "export const send = (...args: [unknown, string]): void => {\n  window.postMessage(...args);\n};",
      violations: 0,
    },
    // A spread inside an argument is no spread of the call's own, so the call still names no origin
    {
      name: "windowNestedSpreadArgument",
      source: "export const send = (values: number[]): void => {\n  window.postMessage(Math.max(...values));\n};",
      violations: 1,
    },
    // A worker's message takes no origin, and neither does a message on a port, so the rule reads only a window
    {
      name: "worker",
      source:
        'export const send = (worker: Pick<Worker, "postMessage">, request: number): void => {\n  worker.postMessage(request);\n};',
      violations: 0,
    },
    {
      name: "workerScope",
      source: "export const send = (response: number): void => {\n  self.postMessage(response);\n};",
      violations: 0,
    },
    {
      name: "messagePort",
      source: "export const send = (port: MessagePort, message: number): void => {\n  port.postMessage(message);\n};",
      violations: 0,
    },
  ];
  const violationsOf = setupPluginSuite({ fixtures: FIXTURES, plugin: "postMessage", rules: [RULE] });

  test("a worker posting a message", () => {
    expect.hasAssertions();

    expect(violationsOf("worker")).toBe(0);
  });

  test("a window posting without a target origin", () => {
    expect.hasAssertions();

    expect(violationsOf("windowWithoutOrigin")).toBe(1);
  });
});
