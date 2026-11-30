import type { CommissionTask } from "../../types";
import type { TaskTool } from "./TaskTool";
import type { TaskUpdateStatus } from "./TaskUpdateStatus";

// One task tool call with what its result says, in the shapes the engine's own tools declare
export type TaskCall =
  | {
      id: string;
      status?: CommissionTask["status"] | TaskUpdateStatus | undefined;
      subject?: string | undefined;
      tool: typeof TaskTool.TaskUpdate;
    }
  | { id: string; subject: string; tool: typeof TaskTool.TaskCreate }
  | { todos: { content: string; status: CommissionTask["status"] }[]; tool: typeof TaskTool.TodoWrite };
