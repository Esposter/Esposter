// A selector a class member carries, as perfectionist's sort-classes names it. A group is matched on its selector
// And its modifiers, so every rule names a selector through this set rather than by its spelling
export const ClassMemberSelector = {
  AccessorProperty: "accessor-property",
  Constructor: "constructor",
  FunctionProperty: "function-property",
  GetMethod: "get-method",
  IndexSignature: "index-signature",
  Method: "method",
  Property: "property",
  SetMethod: "set-method",
  StaticBlock: "static-block",
} as const;
export type ClassMemberSelector = (typeof ClassMemberSelector)[keyof typeof ClassMemberSelector];
