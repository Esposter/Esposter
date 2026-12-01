import { Environment } from "#shared/models/environment/Environment";

import {
  CloudflareEnvironment,
  CloudflareEnvironments,
} from "../../../packages/db-schema/src/models/cloudflare/CloudflareEnvironment.ts";

// The environment the app's bindings are for: CI sets CLOUDFLARE_ENV by its branch, and without it `nuxt dev` binds the
// Development environment, which Nuxt marks by setting NODE_ENV before it loads this configuration, and a build binds
// Prod. The dev server, the dev seed and the tests' mock database then open one local D1 file, the development
// Database's. Any Other value is a typo that would deploy one environment's bindings under another's name, so it fails
// The build
export const getCloudflareEnvironment = (): CloudflareEnvironment => {
  const value =
    process.env.CLOUDFLARE_ENV ??
    (process.env.NODE_ENV === Environment.Development
      ? CloudflareEnvironment.Development
      : CloudflareEnvironment.Production);
  const environment = CloudflareEnvironments.find((cloudflareEnvironment) => cloudflareEnvironment === value);
  if (!environment)
    /* oxlint-disable-next-line error-handling/no-bare-error -- runtime: configuration loads before `@esposter/shared`
       is built */
    throw new Error(`CLOUDFLARE_ENV must be one of ${CloudflareEnvironments.join(", ")}, got ${value}`);
  return environment;
};
