import type { SceneCanvas } from "vue-threejs-headless";

// The scene canvas the world is drawn on, as the session reads it through its template ref: its context holds the
// Camera the frame is drawn through and the advance a paused world asks for its frames by
export type WorldCanvasInstance = InstanceType<typeof SceneCanvas>;
