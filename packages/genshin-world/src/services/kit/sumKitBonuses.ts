// The sum of each key the given bonuses give, each starting at the zero the caller gives it. A key one of them adds is
// Summed whether or not the zero lists it, so a bonus a passive adds reaches every read of the sum
export const sumKitBonuses = <Bonus extends Partial<Record<string, number>>>(
  zero: Bonus,
  bonuses: readonly (Partial<Bonus> | undefined)[],
): Bonus => {
  const sum: Partial<Record<string, number>> = { ...zero };
  for (const bonus of bonuses)
    for (const [key, value] of Object.entries<number | undefined>(bonus ?? {}))
      sum[key] = (sum[key] ?? 0) + (value ?? 0);
  /* oxlint-disable-next-line typescript/no-unsafe-type-assertion -- limit: the sum holds every key a bonus adds, and a
     bonus may add a key the generic `Bonus` does not name, so no type it can be written as covers the record */
  return sum as Bonus;
};
