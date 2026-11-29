import { RESPONDENT_PROCEDURE_REASON } from "#server/services/survey/constants";
import { standardRateLimitedProcedure } from "#server/trpc/procedure/standardRateLimitedProcedure";

export const standardRespondentProcedure = standardRateLimitedProcedure.meta({
  humanOnly: RESPONDENT_PROCEDURE_REASON,
});
