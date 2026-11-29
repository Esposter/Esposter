import { describe, vi } from "vitest";

// An onWaiting spy that resolves `announced` once the waiter has announced its wait
export const createWaitingAnnouncer = () => {
  const { promise: announced, resolve: announce } = Promise.withResolvers<void>();
  const onWaiting = vi.fn<() => void>(() => {
    announce();
  });
  return { announced, onWaiting };
};

describe.todo("createWaitingAnnouncer");
