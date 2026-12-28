import { STREAM_INDEX_SUFFIX } from "#src/services/genshinAssets/world/constants";

// The name of the stream an index lists the chunks of
export const getIndexStreamName = (indexName: string): string => indexName.slice(0, -STREAM_INDEX_SUFFIX.length);
