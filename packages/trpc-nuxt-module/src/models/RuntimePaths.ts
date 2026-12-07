// The runtime files the generated handlers and types import, each as the file it resolves to from the module's own
// Location: its source in a checkout, its dist once published
export interface RuntimePaths {
  constants: string;
  createTRPCEventHandler: string;
  createTRPCWebSocketHandler: string;
  TRPCWebSocketConnection: string;
}
