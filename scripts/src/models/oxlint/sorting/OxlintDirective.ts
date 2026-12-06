// The directive names an oxlint comment carries, as the disable and enable comments spell them
export const OxlintDirective = {
  Disable: "oxlint-disable",
  DisableLine: "oxlint-disable-line",
  DisableNextLine: "oxlint-disable-next-line",
  Enable: "oxlint-enable",
} as const;
export type OxlintDirective = (typeof OxlintDirective)[keyof typeof OxlintDirective];
export const OxlintDirectives: OxlintDirective[] = Object.values(OxlintDirective);
