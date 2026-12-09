import { WebGPURenderer } from "three/webgpu";

// The renderer a canvas makes when its host gives none: WebGPU where the browser has it, with multisampling off since
// The post chain anti-aliases its own targets. The discrete GPU is asked for where the browser honours the ask, and
// Windows browsers warn of it and ignore it, so the ask is left out there
export const createDefaultRenderer = (canvas: HTMLCanvasElement): WebGPURenderer =>
  new WebGPURenderer({
    antialias: false,
    canvas,
    ...(window.navigator.userAgent.includes("Windows") ? {} : { powerPreference: "high-performance" as const }),
  });
