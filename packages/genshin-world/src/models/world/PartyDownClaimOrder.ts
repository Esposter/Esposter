// The order each owner's party-down claim is asked in, one number apiece.
// The trial's arena is asked ahead of the domain's, so a fall inside a trial ends the trial.
// That is the claim the fall reaches first
export const PartyDownClaimOrder = { Trial: 0, Domain: 1 } as const;
export type PartyDownClaimOrder = (typeof PartyDownClaimOrder)[keyof typeof PartyDownClaimOrder];
