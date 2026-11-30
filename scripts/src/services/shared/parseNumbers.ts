import { InvalidOperationError, Operation } from "@esposter/shared";

// A command line's numbers, split on a comma unless a separator says otherwise. Each is rejected, not read as
// Something it never said: an empty or non-numeric entry, which `Number` reads as 0 or NaN, or a wrong count
export const parseNumbers = (
  value: string,
  name: string,
  count?: number,
  separator: RegExp | string = ",",
): number[] => {
  const entries = value.split(separator);
  if (count !== undefined && entries.length !== count)
    throw new InvalidOperationError(Operation.Read, name, `${value} is not ${count} numbers split by ${separator}`);
  return entries.map((entry) => {
    const number = Number(entry);
    if (entry.trim() === "" || !Number.isFinite(number))
      throw new InvalidOperationError(
        Operation.Read,
        name,
        `${value} holds ${entry || "an empty entry"}, not a number`,
      );
    return number;
  });
};
