import { z } from "zod";

// Every bucket is private unless its name says `public-`, so a public one is always visible in its name. Each name is
// Also its R2 bucket's name
export const StorageBucket = {
  ClickerAssets: "clicker-assets",
  GenshinAssets: "genshin-assets",
  MessageAssets: "message-assets",
  PublicAppAssets: "public-app-assets",
  PublicHostedAssets: "public-hosted-assets",
  PublicUserAssets: "public-user-assets",
  ResourceAssets: "resource-assets",
  UserAssets: "user-assets",
} as const;
export type StorageBucket = (typeof StorageBucket)[keyof typeof StorageBucket];

export const storageBucketSchema = z.enum(StorageBucket) satisfies z.ZodType<StorageBucket>;

export const StorageBuckets = Object.values(StorageBucket);
// The buckets the web Worker serves at their stable urls: the app's own and the users'. The shared hosted bucket is read
// From its custom domain, so it is not served there
export const ServedPublicStorageBuckets = [StorageBucket.PublicAppAssets, StorageBucket.PublicUserAssets] as const;
