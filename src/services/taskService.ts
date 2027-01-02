import { randomUUID } from "node:crypto";
import type { Task, TaskStatus } from "../models/task.js";

const tasks: Task[] = [];

export function createTask(title: string, description?: string): Task {
  const task: Task = {
    id: randomUUID(),
    title,
    description,
    status: "pending",
    createdAt: new Date(),
  };
  tasks.push(task);
  return task;
}

export function listTasks(): Task[] {
  return [...tasks];
}

export function listTasksByStatus(status: TaskStatus): Task[] {
  return tasks.filter((task) => task.status === status);
}

export function countTasksByStatus(): Record<TaskStatus, number> {
  const counts: Record<TaskStatus, number> = { pending: 0, "in-progress": 0, done: 0 };
  for (const task of tasks) counts[task.status]++;
  return counts;
}

export function findTaskById(id: string): Task | undefined {
  return tasks.find((task) => task.id === id);
}

export function updateTaskStatus(id: string, status: TaskStatus): Task | undefined {
  const task = findTaskById(id);
  if (!task) return undefined;
  task.status = status;
  return task;
}

export function deleteTask(id: string): boolean {
  const index = tasks.findIndex((task) => task.id === id);
  if (index === -1) return false;
  tasks.splice(index, 1);
  return true;
}
