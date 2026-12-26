export type TaskStatus = "pending" | "in-progress" | "done";

export interface Task {
  /** UUID */
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  createdAt: Date;
}
