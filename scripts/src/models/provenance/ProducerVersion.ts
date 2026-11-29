// The repository commit a command's code was at, whether its producer's paths held uncommitted changes then, and those
// Paths
export interface ProducerVersion {
  commit: string;
  isDirty: boolean;
  producerPaths: string[];
}
