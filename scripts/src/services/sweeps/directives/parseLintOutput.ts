import type { LintDiagnostic } from "#src/models/sweeps/directives/LintDiagnostic";

import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { getResult } from "@esposter/shared";
import { z } from "zod";

// The findings a lint run prints as JSON, or undefined when its output holds no lint report, as a run that failed does
export const parseLintOutput = (output: string): LintDiagnostic[] | undefined => {
  const lintReportSchema = z.object({
    diagnostics: z.array(z.object({ code: z.string().optional(), filename: z.string(), message: z.string() })),
  });
  const start = output.indexOf("{");
  if (start === -1) return undefined;

  return getResult(() => lintReportSchema.parse(parseMachineJson(output.slice(start)))).match(
    ({ diagnostics }) => diagnostics.map(({ code, filename, message }) => ({ code: code ?? "", filename, message })),
    // A reply that is not a lint report is the failure the caller names, so the caller is handed no report to count
    () => undefined,
  );
};
