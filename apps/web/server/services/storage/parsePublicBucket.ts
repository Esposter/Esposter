import { ServedPublicStorageBuckets } from "@esposter/db-schema";
import { z } from "zod";

const servedPublicBucketSchema = z.enum(ServedPublicStorageBuckets);

export const parsePublicBucket = (bucketName: string) => {
  const { data, success } = servedPublicBucketSchema.safeParse(bucketName);
  return success ? data : undefined;
};
