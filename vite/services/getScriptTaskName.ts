// The task that runs one project's script, named by the script and the project's folder: `build:shared`
export const getScriptTaskName = (scriptName: string, directory: string): string => `${scriptName}:${directory}`;
