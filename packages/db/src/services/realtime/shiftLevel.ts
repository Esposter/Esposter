// A level number moved past the levels the statements before it opened. The -1 a subquery's selected column carries
// Stays as it is
export const shiftLevel = (level: number, offset: number): number => (level < 0 ? level : level + offset);
