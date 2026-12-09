import type { SceneRegistry } from "#src/internal/models/SceneRegistry";
import type { SceneContext } from "#src/models/SceneContext";
import type { Mesh, Object3D } from "three/webgpu";
import type { InjectionKey } from "vue";

// What the host provides to its pieces. Internal: a piece reaches the canvas only through the composables
export const SCENE_CONTEXT_KEY = Symbol("scene context") as InjectionKey<SceneContext>;
export const SCENE_REGISTRY_KEY = Symbol("scene registry") as InjectionKey<SceneRegistry>;
export const SCENE_PARENT_KEY = Symbol("scene parent") as InjectionKey<Object3D>;
// The mesh a scene mesh provides to its geometry and material pieces, which assign themselves to it
export const SCENE_MESH_KEY = Symbol("scene mesh") as InjectionKey<Mesh>;
export const MILLISECONDS_PER_SECOND = 1000;
