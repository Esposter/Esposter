import type { CorsHandlerOptions } from "#src/models/CorsHandlerOptions";
import type { RequestSizeLimiterOptions } from "#src/models/RequestSizeLimiterOptions";
import type { SecurityHeaders } from "#src/models/SecurityHeaders";
import type { SsgOptions } from "#src/models/SsgOptions";

export interface ModuleOptions {
  contentSecurityPolicyReportOnly: boolean;
  corsHandler: CorsHandlerOptions | false;
  // The whole module switched off, which registers no handler, plugin or header
  enabled: boolean;
  headers: false | SecurityHeaders;
  hidePoweredBy: boolean;
  nonce: boolean;
  // Drops the console calls from the built client and server code, through the bundler's own minifier
  removeLoggers: boolean;
  requestSizeLimiter: false | RequestSizeLimiterOptions;
  sri: boolean;
  ssg: false | SsgOptions;
  // Selects the stricter default policy, which the headers default from when it is set
  strict: boolean;
}
