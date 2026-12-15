import type { HostedAssetProduct } from "#src/models/hostedAssets/HostedAssetProduct";

import { CloudflareEnvironment, getHuggingFaceOrigin, HostedAssetOriginMap } from "@esposter/db-schema";

// The origin each environment reads a product's objects from: the environment's own hosted domain, or for a product
// Held in one Hugging Face repository, that repository's origin in both
export const getHostedAssetProductOrigins = (product: HostedAssetProduct): Record<CloudflareEnvironment, string> => {
  if (product.huggingFaceRepository === undefined) return HostedAssetOriginMap;
  const origin = getHuggingFaceOrigin(product.huggingFaceRepository);
  return { [CloudflareEnvironment.Development]: origin, [CloudflareEnvironment.Production]: origin };
};
