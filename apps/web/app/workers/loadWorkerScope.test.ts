import { describe, vi } from "vitest";

// A worker module attaches its listener as it loads, so each test loads a fresh copy against a fake worker scope.
// The listener is read from the scope's first addEventListener call
export const loadWorkerScope = async (importWorker: () => Promise<unknown>) => {
  const scope = {
    addEventListener: vi.fn<(type: string, listener: (event: MessageEvent) => void) => void>(),
    postMessage: vi.fn<(response: unknown) => void>(),
  };
  vi.stubGlobal("self", scope);
  await importWorker();
  const [, listener] = scope.addEventListener.mock.calls[0] ?? [];
  return { listener, scope };
};

describe.todo("loadWorkerScope");
