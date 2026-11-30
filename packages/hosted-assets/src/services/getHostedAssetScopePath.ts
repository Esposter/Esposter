// The path a scope's objects sit under, the scope with its slash, which every object's path starts with
export const getHostedAssetScopePath = (scope: string): string => `${scope}/`;
