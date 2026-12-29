import type { Node } from "three/webgpu";

import { exp, pow } from "three/tsl";

// A light's fall from its middle to nothing by how far from it a point lies: a curve of one form, whose radius and
// Power are fitted to each of the game's textures it stands in for
export const createFalloffNode = (distance: Node<"float">, radius: number, power: number): Node<"float"> =>
  exp(pow(distance.div(radius), power).negate());
