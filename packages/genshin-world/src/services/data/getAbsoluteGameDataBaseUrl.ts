// The cache lists its keys as absolute urls, so a base given relative, as the local mirror's is, is made absolute the
// Same way before any file url is built from it, or a file held under its absolute key never matches its planned url.
// An origin's href ends in a slash that its paths would repeat, so the slash is dropped
export const getAbsoluteGameDataBaseUrl = (gameDataBaseUrl: string): string =>
  new URL(gameDataBaseUrl, window.location.href).href.replace(/\/$/u, "");
