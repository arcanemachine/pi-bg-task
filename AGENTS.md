# pi-bg-task guidance

## Product boundary

`pi-bg-task` provides file-backed background shell tasks for Pi. It overrides `bash` to support immediate and timeout-based backgrounding, registers task inspection and stop tools, exposes `/bg` and `/bg-tasks`, and notifies the agent when a background task finishes.

It does not provide PTY sessions, persistent task state, sub-agents, watchers, streaming-job monitors, or cross-session task recovery. Keep those capabilities out of this package unless a later approved plan changes the boundary.

## Package style

- Keep the source-loaded entrypoint at `src/index.ts` and retain `pi.extensions` metadata in `package.json`.
- Match the maintained Pi package baseline for TypeScript, Vitest, Prettier, optional Pi peer dependencies, metadata, documentation, and verification.
- Keep plans, design notes, and coordination documents in the superproject under `docs/pi-bg-task/`, not in this child repository.
- Preserve the MIT license and attribution for `pi-bg-tasks` and `pi-patty-bg-tasks` source retained by this package.

## Configuration and shortcut behavior

- Read configuration only from Pi's global `settings.json` under the exact `pi-bg-task` namespace.
- Do not add project-local configuration or a package-owned settings file.
- The default shortcut is `ctrl+alt+b`.
- Validate configured shortcuts against Pi's documented key format. Invalid configuration must warn and fall back to the default.
- Thread the resolved shortcut through registration, tool descriptions, and the foreground hint so user-facing text never disagrees with the active binding.
- Retain `/bg` as the terminal-independent manual fallback.
- Do not register `ctrl+b`; Pi uses it for cursor-left.

## Runtime safety

- Preserve process-group termination and the SIGTERM-to-SIGKILL grace sequence.
- Preserve task concurrency, retained-history, output-tail, and log-size limits unless a separately approved change alters them.
- A true foreground cancellation must stop the process; manual, steering, or timeout backgrounding must allow it to continue.
- Session shutdown must terminate running tasks without sending stale completion notifications.
- Do not load this package alongside `pi-bg-tasks`; both override `bash` and register the same command/tool names.

## Verification

Run before completion:

```bash
npm run format:check
npm run typecheck
npm run test
npm run build
npm pack --dry-run
```

Verify user-facing behavior in an isolated running Pi session before acceptance or release. Do not run the destructive superproject root formatter for package-focused changes.

## Source control

- Commit coherent completed work in this child repository with Conventional Commit messages.
- Stage only package files; do not include `node_modules`, `dist`, archives, runtime logs, or local Pi settings.
- Commit the child repository before committing its superproject submodule pointer and integration changes.
- Do not push, publish, or remove the older installed package without explicit authorization.
