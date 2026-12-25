// The share of a fit's items one worker thread takes, and the folder it reads their files from
export interface FitShard<T> {
  directory: string;
  items: T[];
}
