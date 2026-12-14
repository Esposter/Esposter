import { describe, vi } from "vitest";

// The shared navigator.onLine simulation for offline/online cache and subscribable tests.
export const goOffline = () => {
  vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
  window.dispatchEvent(new Event("offline"));
};

describe.todo("goOffline");
