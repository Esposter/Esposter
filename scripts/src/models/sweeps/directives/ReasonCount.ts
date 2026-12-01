// A reason that recurs across directives, with the rule its directives name and how many carry it; a rule of "" is a
// Bare directive that names none
export interface ReasonCount {
  count: number;
  reason: string;
  rule: string;
}
