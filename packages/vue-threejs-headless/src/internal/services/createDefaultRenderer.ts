import { ACESFilmicToneMapping, WebGPURenderer } from "three/webgpu";

// The renderer a canvas makes when its host gives none: WebGPU where the browser has it, multisampled and tone mapped
// ACES Filmic as the TresJS canvas drew, since a canvas given no factory has no post chain to grade its frame.
// The discrete GPU is asked for where the browser honours the ask.
// Windows browsers warn of the ask and ignore it, so it is left out there.
export const createDefaultRenderer = (canvas: HTMLCanvasElement): WebGPURenderer => {
  const renderer = new WebGPURenderer({
    antialias: true,
    canvas,
    ...(window.navigator.userAgent.includes("Windows") ? {} : { powerPreference: "high-performance" as const }),
  });
  renderer.toneMapping = ACESFilmicToneMapping;
  return renderer;
};
