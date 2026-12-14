import type { RealtimeSocketOptions } from "#src/models/realtime/RealtimeSocketOptions";

import { sendRealtimeFrame } from "#src/services/realtime/sendRealtimeFrame.test";
import { describe, vi } from "vitest";

export const openRealtimeSocket = vi.fn<
  (
    getUrl: () => string,
    onFrame: (text: string) => void,
    options?: RealtimeSocketOptions,
  ) => { close: () => void; send: (text: string) => void }
>((_getUrl, _onFrame, options) => {
  options?.onSettled?.();
  options?.onOpen?.();
  return { close: () => undefined, send: sendRealtimeFrame };
});

describe.todo("openRealtimeSocket");
