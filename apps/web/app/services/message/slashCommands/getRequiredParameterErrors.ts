import { slashCommandParameterValueSchema } from "#src/models/message/slashCommands/slashCommandParameterValueSchema";
import { REQUIRED_ERROR_MESSAGE } from "#src/services/message/slashCommands/constants";

// The errors a required parameter's value shows: the one required message while the value is missing
export const getRequiredParameterErrors = (value: unknown): string[] =>
  slashCommandParameterValueSchema.safeParse(value).success ? [] : [REQUIRED_ERROR_MESSAGE];
