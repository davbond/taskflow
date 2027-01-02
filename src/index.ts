import { createInterface } from "node:readline";
import type { Task, TaskStatus } from "./models/task.js";
import {
  createTask,
  deleteTask,
  listTasks,
  listTasksByStatus,
  updateTaskStatus,
} from "./services/taskService.js";
import { formatError, formatTask, formatTitle } from "./utils/display.js";

const MENU = `
${formatTitle("=== TaskFlow v0.1.0 ===")}
1. Create task
2. List tasks
3. Update status
4. Remove task
5. Filter tasks by status
6. Exit
`;

const STATUSES: TaskStatus[] = ["pending", "in-progress", "done"];

const rl = createInterface({ input: process.stdin, output: process.stdout });
const lines = rl[Symbol.asyncIterator]();
let inputClosed = false;
rl.once("close", () => {
  inputClosed = true;
});

/** Returns the trimmed answer, or undefined when input ends (Ctrl+C / Ctrl+D). */
async function ask(question: string): Promise<string | undefined> {
  if (!inputClosed) {
    rl.setPrompt(question);
    rl.prompt();
  }
  const { value, done } = await lines.next();
  return done ? undefined : value.trim();
}

function printTasks(tasks: Task[] = listTasks(), emptyMessage = "No tasks yet."): void {
  if (tasks.length === 0) {
    console.log(emptyMessage);
    return;
  }
  for (const task of tasks) console.log(formatTask(task));
}

/** Shows the tasks and asks for one by its short (or full) ID. */
async function selectTask(): Promise<Task | undefined> {
  printTasks();
  if (listTasks().length === 0) return undefined;

  const id = (await ask("Task ID: "))?.toLowerCase();
  if (id === undefined) return undefined;

  const matches = id ? listTasks().filter((task) => task.id.startsWith(id)) : [];
  if (matches.length === 1) return matches[0];
  console.log(
    formatError(
      matches.length === 0
        ? "Task not found."
        : "Several tasks match that ID. Type more characters.",
    ),
  );
  return undefined;
}

async function handleCreate(): Promise<void> {
  const title = await ask("Title: ");
  if (title === undefined) return;
  if (!title) {
    console.log(formatError("Title cannot be empty."));
    return;
  }
  const description = await ask("Description (optional): ");
  if (description === undefined) return;
  console.log(`Created: ${formatTask(createTask(title, description || undefined))}`);
}

async function handleUpdateStatus(): Promise<void> {
  const task = await selectTask();
  if (!task) return;

  const options = STATUSES.map((status, i) => `${i + 1}. ${status}`).join("  ");
  const answer = await ask(`New status (${options}): `);
  if (answer === undefined) return;

  const status = STATUSES.find((s, i) => answer === s || answer === String(i + 1));
  if (!status) {
    console.log(formatError("Invalid status."));
    return;
  }
  const updated = updateTaskStatus(task.id, status);
  console.log(updated ? `Updated: ${formatTask(updated)}` : formatError("Task not found."));
}

async function handleFilter(): Promise<void> {
  const filters = ["all", ...STATUSES] as const;
  const options = filters.map((filter, i) => `${i + 1}. ${filter}`).join("  ");
  const answer = await ask(`Show (${options}): `);
  if (answer === undefined) return;

  const filter = filters.find((f, i) => answer === f || answer === String(i + 1));
  if (!filter) {
    console.log(formatError("Invalid filter."));
    return;
  }
  if (filter === "all") printTasks();
  else printTasks(listTasksByStatus(filter), `No ${filter} tasks.`);
}

async function handleRemove(): Promise<void> {
  const task = await selectTask();
  if (!task) return;
  console.log(deleteTask(task.id) ? `Removed: ${task.title}` : formatError("Task not found."));
}

async function main(): Promise<void> {
  while (true) {
    console.log(MENU);
    const choice = await ask("Choose an option: ");
    switch (choice) {
      case "1":
        await handleCreate();
        break;
      case "2":
        printTasks();
        break;
      case "3":
        await handleUpdateStatus();
        break;
      case "4":
        await handleRemove();
        break;
      case "5":
        await handleFilter();
        break;
      case "6":
      case undefined:
        console.log("Goodbye!");
        rl.close();
        return;
      default:
        console.log(formatError("Invalid option. Choose 1-6."));
    }
  }
}

await main();
