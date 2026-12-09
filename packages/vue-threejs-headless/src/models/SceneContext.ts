import type { SceneSize } from "#src/models/SceneSize";
import type { PerspectiveCamera, Scene, WebGPURenderer } from "three/webgpu";
import type { ShallowRef } from "vue";

export interface SceneContext {
  // Manual mode: draws one frame once ready; ignored in always mode
  advance: () => void;
  // The most recently mounted camera still mounted; undefined when none is
  camera: ShallowRef<PerspectiveCamera | undefined>;
  // True once the renderer has initialised; the host mounts its pieces under v-if="isReady"
  isReady: Readonly<ShallowRef<boolean>>;
  // A getter: throws SceneNotReadyError before isReady, and after the host is torn down
  readonly renderer: WebGPURenderer;
  // The root every top-level piece attaches to
  scene: Scene;
  size: SceneSize;
}
