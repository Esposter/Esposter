import { ACESFilmicToneMapping, WebGPURenderer } from "three/webgpu";

// The renderer a canvas makes when its host gives none: WebGPU where the browser has it, multisampled and with the ACES
// Filmic tone mapping the TresJS canvas drew with, since a canvas given no factory has no post chain to smooth or grade
// Its frame. The discrete GPU is asked for where the browser honours the ask, and Windows browsers warn of it and ignore
// It, so the ask is left out there
export const createDefaultRenderer = (canvas: HTMLCanvasElement): WebGPURenderer => {
  const renderer = new WebGPURenderer({
    antialias: true,
    canvas,
    ...(window.navigator.userAgent.includes("Windows") ? {} : { powerPreference: "high-performance" as const }),
  });
  renderer.toneMapping = ACESFilmicToneMapping;
  return renderer;
};
