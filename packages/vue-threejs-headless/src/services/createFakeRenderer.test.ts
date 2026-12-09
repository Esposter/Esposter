import type { Camera, Object3D } from "three/webgpu";
import type { Mock } from "vitest";

import { describe, vi } from "vitest";

// What a test reads and drives on the fake: each call the package makes, and `tick`, the frame the package handed to
// `setAnimationLoop`
export interface FakeRenderer {
  dispose: Mock<() => void>;
  init: Mock<() => Promise<void>>;
  isWebGPURenderer: boolean;
  render: Mock<(scene: Object3D, camera: Camera) => void>;
  setAnimationLoop: Mock<(callback: ((time: number) => void) | null) => void>;
  setPixelRatio: Mock<(ratio: number) => void>;
  setSize: Mock<(width: number, height: number, updateStyle: boolean) => void>;
  tick: (time: number) => void;
}

// A renderer with no GPU behind it. The package's frame is run by `tick`, as the browser runs it on an animation tick,
// And `init` can be held pending by the test
export const createFakeRenderer = (init: Promise<void> = Promise.resolve()): FakeRenderer => {
  let loop: ((time: number) => void) | null = null;
  return {
    dispose: vi.fn<() => void>(),
    init: vi.fn<() => Promise<void>>(() => init),
    isWebGPURenderer: true,
    render: vi.fn<(scene: Object3D, camera: Camera) => void>(),
    setAnimationLoop: vi.fn<(callback: ((time: number) => void) | null) => void>((callback) => {
      loop = callback;
    }),
    setPixelRatio: vi.fn<(ratio: number) => void>(),
    setSize: vi.fn<(width: number, height: number, updateStyle: boolean) => void>(),
    tick: (time: number) => {
      loop?.(time);
    },
  };
};

describe.todo("createFakeRenderer");
