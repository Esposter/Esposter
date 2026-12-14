import { RealtimeObject } from "#src/durableObjects/RealtimeObject";
import { describe } from "vitest";

// The methods an object's class adds to the base it extends, so each is one of its RPC methods. The base's own methods
// Are left out, as is the entry the check goes through
export const getRpcMethods = (object: object): string[] => {
  const names = new Set<string>();
  for (
    let prototype: null | object = Object.getPrototypeOf(object) as null | object;
    prototype !== null && prototype !== Object.prototype && prototype !== RealtimeObject.prototype;
    prototype = Object.getPrototypeOf(prototype) as null | object
  )
    for (const name of Object.getOwnPropertyNames(prototype))
      if (name !== "constructor" && name !== "invoke") names.add(name);
  return [...names];
};

describe.todo("getRpcMethods");
