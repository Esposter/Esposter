// One `bench()` entry's measured latency. Vitest reports throughput alongside it, and the whole of tinybench's
// Statistics set under `latency`; only the fields the markdown table renders are named. `rank` is 1 for the
// Fastest task — the order Vitest reports and the report writes, so a row's position never depends on where a
// Registration happened to sit in the file.
export interface BenchmarkTestCaseTask {
  latency: { mean: number; p99: number; rme: number; samplesCount: number };
  name: string;
  rank: number;
}
