# Changelog

## Unreleased

## 0.1.0 - 2026-09-20

- Package the focused background-task implementation as the standalone `@arcanemachine/pi-bg-task` Pi extension.
- Default manual backgrounding to `Ctrl+Alt+B` and allow the global `pi-bg-task.shortcut` setting to select another Pi shortcut.
- Show the active configured shortcut in foreground-task guidance and preserve `/bg` as a terminal-independent fallback.
- Retain background completion notifications, task inspection and stop tools, steering-based backgrounding, bounded logs, and process-tree cleanup from the upstream implementation.
