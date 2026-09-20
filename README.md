# pi-bg-task

Run long-lived shell commands in the background from [Pi](https://pi.dev), inspect or stop them later, and notify the agent when they finish.

> Like this extension? See [my other Pi extensions](https://github.com/arcanemachine/pi-projects).

`pi-bg-task` is based on [`pi-bg-tasks`](https://github.com/cyzlmh/pi-extensions/tree/main/pi-bg-tasks), which was forked from [`pi-patty-bg-tasks`](https://github.com/patty-io/pi-patty-bg-tasks). It retains their focused, file-backed task model without adding PTY sessions, sub-agents, watchers, or streaming-job monitors.

## Requirements

- Pi 0.84.1 or later
- Node.js 22.19.0 or later for package development
- A POSIX-like system with process-group signals

## Installation

Install directly from GitHub after the repository has been published:

```bash
pi install git:github.com/arcanemachine/pi-bg-task
```

For local development:

```bash
pi -ne -e ./src/index.ts --no-session
```

Do not load this package alongside `pi-bg-tasks`. Both packages override Pi's `bash` tool and register the same commands and task tools.

## Features

- **Background-aware `bash` override:** use `run_in_background: true` to detach immediately, or let a foreground command move to the background when its timeout expires.
- **Completion notifications:** a background task sends one completion message to the agent with its status, exit code, and output preview.
- **Manual backgrounding:** press the configured shortcut or run `/bg` while a foreground command is active.
- **Steering without interruption:** submitting a steering message while a foreground command runs moves the command to the background so the message can proceed.
- **Task inspection and control:** list tasks, read a bounded output snapshot, or stop a task gracefully.
- **Process-tree cleanup:** stop operations use SIGTERM, wait up to five seconds, then use SIGKILL if necessary.
- **Bounded resources:** task concurrency, retained history, output preview, and log size are capped.

## Shortcut

The default shortcut is `Ctrl+Alt+B`. It applies while Pi's interactive editor is active and a foreground `bash` command is running.

Configure it in Pi's global settings file at `~/.pi/agent/settings.json`:

```json
{
  "pi-bg-task": {
    "shortcut": "ctrl+alt+b"
  }
}
```

Use a shortcut string from Pi's documented `modifier+key` format. Supported modifiers are `ctrl`, `shift`, `alt`, and `super`; they can be combined. Restart Pi or run `/reload` after changing the setting. Invalid values produce a warning and fall back to `ctrl+alt+b`.

The setting is intentionally global. Keyboard behavior depends on the user's terminal rather than on a project, so project-local settings do not override it. `ctrl+b` is reserved by Pi for cursor-left and is rejected by this extension.

### Why not default to Ctrl+Shift+B?

Traditional terminal input commonly sends the same control byte for `Ctrl+B` and `Ctrl+Shift+B`. Pi can distinguish `Ctrl+Shift+B` when the terminal supplies an enhanced keyboard protocol, such as the Kitty keyboard protocol or xterm `modifyOtherKeys`, but not every terminal or multiplexer configuration does so.

`Ctrl+Alt+B` is distinguishable in more legacy terminal configurations and is therefore the default. You may configure `ctrl+shift+b` if your terminal reports it distinctly. `/bg` and steering with Enter remain available regardless of shortcut support.

## Tools

### `bash`

Overrides Pi's built-in `bash` tool while retaining its normal renderer and adds:

- `run_in_background: true` to start detached immediately;
- automatic backgrounding when a foreground command reaches its timeout;
- optional `description` text used as the task name.

Foreground commands that finish within two seconds return normally. Longer commands display a progress preview and the configured shortcut hint. Explicitly backgrounded commands write combined standard output and standard error to `/tmp/pi-bg-tasks/<task-id>.log`.

### `bg_list`

Lists running tasks first, followed by recently finished tasks.

### `bg_output`

Accepts `task_id` and returns task metadata, the last 32 KiB of output, and the log path. Use Pi's Read tool against that path when a larger bounded portion is needed.

### `bg_stop`

Accepts `task_id` and an optional `reason`. It sends SIGTERM to the task's process group, waits up to five seconds, and then sends SIGKILL if the group remains alive.

## Commands and input behavior

| Action                    | Behavior                                                                  |
| ------------------------- | ------------------------------------------------------------------------- |
| Configured shortcut       | Move every active foreground command to the background                    |
| `/bg`                     | Perform the same manual backgrounding action                              |
| `/bg-tasks`               | Display the current task list in a Pi notification                        |
| Enter while streaming     | A steering message backgrounds active foreground commands before delivery |
| Alt+Enter while streaming | A queued follow-up does not background the foreground command             |

## Runtime behavior and limits

- Output goes directly from the child process to a file descriptor; JavaScript does not relay every output chunk.
- Each command runs in a detached process group so stop and shutdown operations can address the process tree.
- A genuine Pi cancellation terminates a foreground process. Manual backgrounding, steering, and timeout promotion allow it to continue.
- The registry is process-local and in memory. It permits up to 16 concurrent tasks and retains up to 20 recent terminal tasks.
- A log larger than 64 MiB causes the task to be killed.
- Logs older than 24 hours are removed on session start.
- Session shutdown silently terminates remaining tasks so child processes do not outlive Pi.
- Reading a completed task through `bg_output` or deliberately stopping it suppresses the automatic completion notification.

## Development

```bash
npm install --ignore-scripts --workspaces=false
npm run format:check
npm run typecheck
npm run test
npm run build
npm pack --dry-run
```

Pi loads the TypeScript entrypoint directly from `src/index.ts`; the compiled output exists for validation and is not the runtime package entrypoint.

## License

MIT. See [LICENSE.md](./LICENSE.md).

The retained source includes copyright notices for patty.io and cyzlmh. See the upstream projects linked above for their original implementations.
