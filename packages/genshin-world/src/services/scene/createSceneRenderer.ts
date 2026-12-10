import { createGenshinRenderer } from "genshin-engine";

// The renderer a scene canvas is handed, the engine's own on the canvas it is given. Windows chooses the discrete GPU
// By the system's own setting, so the browser's ask is read here rather than in the engine
export const createSceneRenderer = (canvas: HTMLCanvasElement) =>
  createGenshinRenderer(canvas, { honoursPowerPreference: !window.navigator.userAgent.includes("Windows") });
