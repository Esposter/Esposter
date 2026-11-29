import { BLUEPRINT_ENTRY_TOKEN_REGEX } from "#shared/services/resource/blueprint/constants";
import { substituteBlueprintTokens } from "#shared/services/resource/blueprint/substituteBlueprintTokens";

// Replaces every `{{entry:key}}` in one string with the created resource id of that alias — the late-bound
// Cross-resource link. Topological create order guarantees every referenced alias is already in `aliasIdMap`, and
// The sort rejects an unknown alias before anything is created, so every token reaching this replacer names an alias
// In the map; a token the map lacks is left as written should one ever get past that check
export const substituteBlueprintEntryAliasTokens = (value: string, aliasIdMap: Map<string, string>): string =>
  substituteBlueprintTokens(value, BLUEPRINT_ENTRY_TOKEN_REGEX, aliasIdMap);
