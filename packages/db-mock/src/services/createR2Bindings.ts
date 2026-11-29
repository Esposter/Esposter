// One R2 binding per bucket name, each bound under its own name, the way a Worker's bucket bindings are read
export const createR2Bindings = (bucketNames: string[]): Record<string, { name: string; type: "r2" }> =>
  Object.fromEntries(bucketNames.map((bucketName) => [bucketName, { name: bucketName, type: "r2" as const }]));
