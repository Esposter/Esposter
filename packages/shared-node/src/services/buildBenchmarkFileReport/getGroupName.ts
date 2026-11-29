import type { BenchmarkTestCase } from "#src/models/BenchmarkTestCase";

export const getGroupName = (testCase: BenchmarkTestCase, benchmarkName: string, benchmarkCount: number): string =>
  benchmarkCount > 1 ? `${testCase.fullName} > ${benchmarkName}` : testCase.fullName;
