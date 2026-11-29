export interface PendingTimer {
  callback: () => void;
  isInterval: boolean;
}
