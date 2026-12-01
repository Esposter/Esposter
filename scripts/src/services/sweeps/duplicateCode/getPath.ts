import { toRepositoryPath } from "#src/services/shared/toRepositoryPath";

export const getPath = (sourceId: string, line: number): string => `${toRepositoryPath(sourceId)}:${line}`;
