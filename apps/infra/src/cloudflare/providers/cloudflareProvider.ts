import { tokEsposterInfra } from "#src/cloudflare/resources/accountTokens/tokEsposterInfra";
import * as cloudflare from "@pulumi/cloudflare";

// The provider the program's Cloudflare resources are made under, except the account tokens, which the token admin
// Provider makes. Its token is the infra token's value, so the program holds no credential of its own, and the infra
// Token is created before this provider is configured
export const cloudflareProvider: cloudflare.Provider = new cloudflare.Provider(
  "cloudflare",
  { apiToken: tokEsposterInfra.value },
  { protect: true },
);
