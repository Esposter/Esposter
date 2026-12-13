export interface OutdatedDependency {
  current: string;
  dependencyName?: string;
  dependencyType: string;
  dependents: string[];
  latest: string;
  packageName: string;
}
