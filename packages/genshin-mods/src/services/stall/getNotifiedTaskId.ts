// The task a background task notification reports on, named by its `<task-id>` line
export const getNotifiedTaskId = (text: string): string | undefined =>
  /<task-id>(?<taskId>[^<]+)<\/task-id>/u.exec(text)?.groups?.taskId;
