import { RESPONDENT_PROCEDURE_REASON } from "#server/services/survey/constants";
import { slowRateLimitedProcedure } from "#server/trpc/procedure/slowRateLimitedProcedure";

export const slowRespondentProcedure = slowRateLimitedProcedure.meta({ humanOnly: RESPONDENT_PROCEDURE_REASON });
