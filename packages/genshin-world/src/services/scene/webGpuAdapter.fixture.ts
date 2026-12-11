// The browser's WebGPU adapter, which a suite drawing a whole scene is skipped without: a scene culls in a compute pass
// Three compiles only for a WebGPU backend, so on a runner with none it falls back to WebGL2, where the pass is refused
// And software drawing runs past every timeout. `navigator.gpu` alone says nothing, being there with no adapter behind it
/* oxlint-disable-next-line selector-ban/no-restricted-syntax -- runtime: only the browser test host reads this
A suite's skip is decided when it is collected */
export const webGpuAdapter: GPUAdapter | null | undefined = await window.navigator.gpu?.requestAdapter();
