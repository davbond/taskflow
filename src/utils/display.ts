import chalk from "chalk";
import type { Task, TaskStatus } from "../models/task.js";

const STATUS_COLORS: Record<TaskStatus, (text: string) => string> = {
  pending: chalk.yellow,
  "in-progress": chalk.blue,
  done: chalk.green,
};

export function formatTitle(text: string): string {
  return chalk.bold.blue(text);
}

export function formatStatus(status: TaskStatus): string {
  return STATUS_COLORS[status](`[${status}]`);
}

export function formatTask(task: Task): string {
  return `${formatStatus(task.status)} ${task.title} (${task.id.slice(0, 8)})`;
}

export function formatError(message: string): string {
  return chalk.red(message);
}
