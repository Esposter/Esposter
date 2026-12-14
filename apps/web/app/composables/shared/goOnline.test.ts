import { describe, vi } from "vitest";

export const goOnline = () => {
  vi.spyOn(navigator, "onLine", "get").mockReturnValue(true);
  window.dispatchEvent(new Event("online"));
};

describe.todo("goOnline");
