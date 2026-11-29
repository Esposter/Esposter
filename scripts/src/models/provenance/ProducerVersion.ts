// The repository commit a command's code was at, whether its producer's paths held uncommitted changes then, and those
// Paths
export interface ProducerVersion {
  commit: string;
  isDirty: boolean;
  producerPaths: string[];
}

// The provenance stamp an output carries beside it: the game version of the install it was read from,
// The command that wrote it, the operating system, the producer's commit and the pinned tools it ran. It holds no
// Absolute path
