// One scheduled or dispatched run of the CI workflow as `gh run list --json` gives the fields the resume row reads
export interface FullSuiteRun {
  conclusion: string;
  createdAt: string;
  databaseId: number;
  status: string;
  url: string;
}
