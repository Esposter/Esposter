// The one status a task update names that takes a task away: the update removes the task from the commission
export const TaskUpdateStatus = { Deleted: "deleted" } as const;
export type TaskUpdateStatus = (typeof TaskUpdateStatus)[keyof typeof TaskUpdateStatus];
