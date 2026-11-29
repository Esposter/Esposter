import { BLUEPRINT_PARAMETER_TOKEN_REGEX } from "#shared/services/resource/blueprint/constants";
import { substituteBlueprintTokens } from "#shared/services/resource/blueprint/substituteBlueprintTokens";

// Replaces every `{{parameter:key}}` in one string with its resolved deploy-time value. A key the manifest never
// Declared resolves to nothing and is left exactly as the content carries it, which is what
// [content token rewriting](openspec/specs/architecture/content-token-rewriting/design.md) requires of an unresolvable
// Token — nothing downstream rejects a leftover token, so a typo'd key ships as its literal text rather than failing
// The deploy. The lookup is a Map so a key naming an `Object.prototype` member (`constructor`, `toString`) resolves to
// Nothing like any other undeclared key instead of substituting an inherited builtin
export const substituteBlueprintParameterTokens = (value: string, parameterValues: Map<string, string>): string =>
  substituteBlueprintTokens(value, BLUEPRINT_PARAMETER_TOKEN_REGEX, parameterValues);
