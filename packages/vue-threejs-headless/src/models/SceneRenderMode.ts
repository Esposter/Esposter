// The two modes a canvas draws in: always, on every animation tick, or manual, only when its host advances it
export const SceneRenderMode = { Always: "always", Manual: "manual" } as const;
export type SceneRenderMode = (typeof SceneRenderMode)[keyof typeof SceneRenderMode];
