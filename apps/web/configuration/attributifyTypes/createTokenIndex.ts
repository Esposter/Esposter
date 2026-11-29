// Every template's tokens, kept by file with a count of the files holding each token, so a file's update costs that
// File alone. An update reports whether a token entered or left the whole set, the one case the declaration can move
export const createTokenIndex = () => {
  const pathTokensMap = new Map<string, Set<string>>();
  const tokenCountMap = new Map<string, number>();
  return {
    getPaths: () => [...pathTokensMap.keys()],
    getTokens: () => new Set(tokenCountMap.keys()),
    update: (path: string, tokens: Set<string>) => {
      let isChanged = false;
      const previousTokens = pathTokensMap.get(path) ?? new Set<string>();
      for (const token of previousTokens) {
        if (tokens.has(token)) continue;
        const count = (tokenCountMap.get(token) ?? 0) - 1;
        if (count > 0) tokenCountMap.set(token, count);
        else {
          tokenCountMap.delete(token);
          isChanged = true;
        }
      }
      for (const token of tokens) {
        if (previousTokens.has(token)) continue;
        const count = (tokenCountMap.get(token) ?? 0) + 1;
        tokenCountMap.set(token, count);
        if (count === 1) isChanged = true;
      }
      if (tokens.size > 0) pathTokensMap.set(path, tokens);
      else pathTokensMap.delete(path);
      return isChanged;
    },
  };
};
