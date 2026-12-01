import { NEUTRALISED_CODE_PREFIX } from "#src/services/sweeps/directives/constants";

// The comment rules report on the neutralised text, so their findings are an artefact of the copy and are left out
export const checkIsReportedCode = (code: string): boolean => !code.startsWith(NEUTRALISED_CODE_PREFIX);
