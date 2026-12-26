import type { CapsulePush } from "#src/models/collision/CapsulePush";
import type { PlacedGeometry } from "#src/models/collision/PlacedGeometry";
import type { Object3D, Vector3 } from "three";
import type { Capsule } from "three/examples/jsm/math/Capsule.js";

// The landmarks' meshes as what a body and a camera collide with, each landmark's triangles held in a bounding volume
// Hierarchy built once in the frame of the group the landmarks are placed in. A sphere's radius must be more than none
export interface LandmarkCollider {
  // How far a sphere of the radius travels from the origin along the unit direction before it touches a landmark, at
  // Most the distance given, or nothing where it touches one at the origin already
  castSphere: (origin: Vector3, direction: Vector3, distance: number, radius: number) => number | undefined;
  // How the capsule is pushed out of every landmark it overlaps, or nothing where it overlaps none
  pushCapsule: (capsule: Capsule) => CapsulePush | undefined;
  // A hierarchy for each of the root's children not yet held, and none for those no longer its children
  syncLandmarks: (root: Object3D) => void;
  // The copies of the geometries given, in the landmarks' frame, in place of those the owner gave before. A geometry's
  // Hierarchy is built once, when a query first reaches a copy of it, so a city's thousands of copies cost nothing to
  // Place
  syncPlacedGeometries: (owner: string, placedGeometries: readonly PlacedGeometry[]) => void;
}
