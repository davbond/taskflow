# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# TaskFlow

Command-line task manager in TypeScript/Node.js.

## Stack

- TypeScript 5.4+ with ES Modules
- Node.js 22+
- chalk for terminal colors
- tsx for direct execution (planned: not installed yet)

## Commands

- `npm start`: runs the app from `dist/`; does not build, so run the build first
- `npm run dev`: watch mode (planned: script not in `package.json` yet)
- `npm run build`: compiles to `dist/`
- `npx tsc --noEmit`: type-check only

No test runner or linter is configured. To smoke-test the menu without a terminal, pipe answers in, one per line:

```sh
npm run build && printf '1\nMy task\n\n2\n6\n' | npm start
```

## Architecture

- `src/models/`: data interfaces and types
- `src/services/`: business logic (pure functions when possible)
- `src/utils/display.ts`: output formatting and colors (chalk); format functions return strings and don't print
- `src/index.ts`: CLI interface (readline)

Things that are easy to miss:

- **Tasks live in memory only**, in a private array in `src/services/taskService.ts`, and are lost on exit. Service functions signal "not found" by returning `undefined` or `false` rather than throwing.
- **All input goes through `ask()`** in `src/index.ts`. It reads from a single shared readline async iterator, which is what makes piped input work; don't add `rl.question()` or a second reader. It returns `undefined` when input ends (Ctrl+C / Ctrl+D), which is distinct from an empty answer `""`.
- **Short IDs are a UI concern.** `selectTask()` resolves any unique UUID prefix; service functions require the full ID.
- **`listTasks()` copies the array, not the tasks**, so mutating a returned task changes the store. Use the service functions for changes.
- **Duplicated values to keep in sync:** the version is in both `package.json` and the `MENU` string; the statuses are in both the `TaskStatus` type and the `STATUSES` array in `src/index.ts`.

## Conventions

- Exported functions with descriptive camelCase names
- Types and interfaces in PascalCase
- Imports with `.js` extension (required by NodeNext)
- Prefer pure functions; isolate side effects
- Use `node:` prefix for native modules (`node:crypto`, `node:fs`)
- Strings with double quotes
- Semicolons required

## Rules

- DO NOT use external libraries without justified need
- DO NOT use `any`; always type explicitly
- DO NOT mix business logic with presentation logic
