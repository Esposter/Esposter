import type { Node, NodeBuilder } from "three/webgpu";

const checkIsVec3Node = (node: Node, builder: NodeBuilder): node is Node<"vec3"> =>
  node.getNodeType(builder) === "vec3";
// A node of no type in three's typings, checked to be a vec3 before it is read as one, so a node of any other type
// Fails the build here rather than in the shader. The type is the builder's to resolve, since a node such as an
// Operator takes its type from its inputs, and its `nodeType` is still null until the builder reads them
export const readVec3Node = (node: Node, builder: NodeBuilder): Node<"vec3"> => {
  if (!checkIsVec3Node(node, builder)) throw new TypeError(`Expected a vec3 node, got ${node.getNodeType(builder)}`);
  return node;
};
