import type { LoadBudget } from "#src/models/genshinParity/LoadBudget";

// The machine every budget was measured on
const MEASURED_MACHINE = "DESKTOP-B9KPH2V";
// The browser's own mark for a long frame, which no frame of a crossing may pass
const LONG_FRAME_MS = 50;
// Each screen's load budget, written at its measured figures plus a tenth on the machine named, so `load` fails a
// Screen that grows past what it loaded when its budget was written, and its crossings' the same way but for their
// Longest frame
export const ScreenLoadBudgetMap: Record<string, LoadBudget> = {
  GameOpening: {
    gameDataBytes: 2559181,
    geometries: 0,
    machine: MEASURED_MACHINE,
    objects: 0,
    programs: 0,
    readyMs: 1158,
    requests: 28,
    textures: 0,
  },
  LoginScreen: {
    gameDataBytes: 2559181,
    geometries: 28,
    machine: MEASURED_MACHINE,
    objects: 57,
    programs: 33,
    readyMs: 6042,
    requests: 52,
    textures: 36,
  },
  WorldScreen: {
    crossings: {
      Liyue: { gameDataBytes: 1917359, longestFrameMs: LONG_FRAME_MS, requests: 28, tileCount: 250 },
      Snezhnograd: { gameDataBytes: 2239735, longestFrameMs: LONG_FRAME_MS, requests: 39, tileCount: 402 },
    },
    gameDataBytes: 4444324,
    geometries: 242,
    machine: MEASURED_MACHINE,
    objects: 593,
    programs: 107,
    readyMs: 11505,
    requests: 104,
    textures: 49,
  },
};
