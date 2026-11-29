// The connection a browser reports, which the DOM types do not declare, and which only Chromium reports
export interface NavigatorWithConnection {
  connection?: { downlink?: number };
}
