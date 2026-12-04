import type { Selector } from "esquery";

import esquery from "esquery";

// Whether oxlint can tell a selector's subject by node type. It calls a selector once per node of its subject's type,
// So a subject that names none runs on every node of every file the list covers (the oxlint skill's rule-cost page).
const checkIsSubjectTyped = (selector: Selector): boolean => {
  // A class (`:function`, `:statement`) stands for a fixed set of node types
  if (selector.type === "class" || selector.type === "identifier") return true;
  // One typed member types the whole compound, and every alternative of a `:matches` must be typed
  else if (selector.type === "compound") return selector.selectors.some((member) => checkIsSubjectTyped(member));
  else if (selector.type === "matches")
    return selector.selectors.every((alternative) => checkIsSubjectTyped(alternative));
  else if (
    selector.type === "adjacent" ||
    selector.type === "child" ||
    selector.type === "descendant" ||
    selector.type === "sibling"
  )
    return checkIsSubjectTyped(selector.right);
  else return false;
};

export const checkIsSelectorTyped = (selector: string): boolean => checkIsSubjectTyped(esquery.parse(selector));
