// Vite+ sets "VP_VERSION" in child processes. Oxlint and Oxfmt use it to load named blocks from a Vite config.
// Their standalone configs export the tool options directly.
export const getStandaloneOxcEnvironment = (): NodeJS.ProcessEnv => ({ ...process.env, VP_VERSION: undefined });
