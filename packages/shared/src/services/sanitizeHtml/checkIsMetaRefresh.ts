// A meta refresh navigates to the URL its content names, so that content is never kept: without it the refresh does
// Nothing
export const checkIsMetaRefresh = (tagName: string, attributes: Record<string, string>): boolean =>
  tagName === "meta" && attributes["http-equiv"]?.trim().toLowerCase() === "refresh";
