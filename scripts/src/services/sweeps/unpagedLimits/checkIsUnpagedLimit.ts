// The three list reads that answer no whole list: a keyset page's `limit + 1`, a single row's `limit(1)`
// And the rate limiter's `.limit({`, which a design never has to name as an exemption
const PAGE_SHAPE_REGEX = /limit\(1\)|limit \+ 1|\.limit\(\{/u;

// A line that makes a capped read the pagination design does not explain, the candidate the pass reads
export const checkIsUnpagedLimit = (line: string): boolean => line.includes(".limit(") && !PAGE_SHAPE_REGEX.test(line);
