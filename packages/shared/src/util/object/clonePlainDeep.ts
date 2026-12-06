import { clone } from "#src/util/object/clone";

// Copies every array and plain object in the tree and shares every other value.
// Functions and class instances pass through, where `structuredClone` would throw or strip the prototype. Dates and
// Other built-ins pass through too.
// A value reached twice is copied once, so a cycle stays a cycle in the copy.
// Reading through a reactive Proxy yields plain copies, so the result holds no proxy.
// A deep copy has its input's type.
/* oxlint-disable-next-line typescript/no-unsafe-type-assertion -- limit: a recursive walk over unknown values cannot
   type it */
export const clonePlainDeep = <T>(data: T): T => clone(data, new WeakMap()) as T;
