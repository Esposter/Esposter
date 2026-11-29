import { getDeviceId } from "#src/services/realtime/getDeviceId";

export const createSocketUrl = (path: string, after?: number) => {
  const url = new URL(path, window.location.href);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  url.searchParams.set("deviceId", getDeviceId());
  if (after !== undefined) url.searchParams.set("after", String(after));
  return url.href;
};
