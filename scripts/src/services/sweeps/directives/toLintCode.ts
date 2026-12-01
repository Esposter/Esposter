import { CORE_PLUGIN_NAME } from "#src/services/sweeps/directives/constants";

// The code a rule reports under: a core rule's is its name under the core plugin, a plugin rule's its plugin's name
export const toLintCode = (ruleKey: string): string => {
  const separatorIndex = ruleKey.indexOf("/");
  return separatorIndex === -1
    ? `${CORE_PLUGIN_NAME}(${ruleKey})`
    : `${ruleKey.slice(0, separatorIndex)}(${ruleKey.slice(separatorIndex + 1)})`;
};
