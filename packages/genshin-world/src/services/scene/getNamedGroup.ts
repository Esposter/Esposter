import { Group } from "three";

// The child group of a parent that carries the name, made and added on first use. Only the parent's children are
// Searched, since the root's own name is empty too, which `getObjectByName` would match for an unnamed family
export const getNamedGroup = (parent: Group, name: string): Group => {
  const namedGroup = parent.children.find((child) => child.name === name);
  if (namedGroup instanceof Group) return namedGroup;
  const group = new Group();
  group.name = name;
  parent.add(group);
  return group;
};
