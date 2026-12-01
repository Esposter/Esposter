export const byName = <T extends { name: string }>(firstNamed: T, secondNamed: T): number =>
  firstNamed.name < secondNamed.name ? -1 : 1;
