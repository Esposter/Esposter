import { ClassMemberSelector } from "#src/models/oxlint/sorting/ClassMemberSelector";

// The group a member is in when no predefined group names it
export const UNKNOWN_CLASS_MEMBER_GROUP = "unknown";
// Perfectionist's default `groups` for a class's members, in the order the groups sort: a member sorts in the first
// Entry naming its group, and a nested array is several groups that sort their members together
export const CLASS_MEMBER_GROUPS: (string | string[])[] = [
  ClassMemberSelector.IndexSignature,
  ["static-property", "static-accessor-property"],
  ["static-get-method", "static-set-method"],
  ["protected-static-property", "protected-static-accessor-property"],
  ["protected-static-get-method", "protected-static-set-method"],
  ["private-static-property", "private-static-accessor-property"],
  ["private-static-get-method", "private-static-set-method"],
  ClassMemberSelector.StaticBlock,
  [ClassMemberSelector.Property, ClassMemberSelector.AccessorProperty],
  [ClassMemberSelector.GetMethod, ClassMemberSelector.SetMethod],
  ["protected-property", "protected-accessor-property"],
  ["protected-get-method", "protected-set-method"],
  ["private-property", "private-accessor-property"],
  ["private-get-method", "private-set-method"],
  ClassMemberSelector.Constructor,
  ["static-method", "static-function-property"],
  ["protected-static-method", "protected-static-function-property"],
  ["private-static-method", "private-static-function-property"],
  [ClassMemberSelector.Method, ClassMemberSelector.FunctionProperty],
  ["protected-method", "protected-function-property"],
  ["private-method", "private-function-property"],
  UNKNOWN_CLASS_MEMBER_GROUP,
];
// Every selector a class member can carry, most specific first, as perfectionist ranks them.
// A function property also carries `property`, and a constructor also carries `method`.
export const SELECTORS = [
  ClassMemberSelector.FunctionProperty,
  ClassMemberSelector.AccessorProperty,
  ClassMemberSelector.Property,
  ClassMemberSelector.Constructor,
  ClassMemberSelector.GetMethod,
  ClassMemberSelector.SetMethod,
  ClassMemberSelector.Method,
  ClassMemberSelector.IndexSignature,
  ClassMemberSelector.StaticBlock,
];
// Longest first, so `get-method` is read as a selector before `method` is, and `function-property` before `property`
export const SELECTORS_LONGEST_FIRST = SELECTORS.toSorted(
  (firstSelector, secondSelector) => secondSelector.length - firstSelector.length,
);
