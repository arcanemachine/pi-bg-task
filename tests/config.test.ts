import { describe, it } from "vitest";
import assert from "node:assert/strict";
import {
  DEFAULT_SHORTCUT,
  formatShortcut,
  normalizeShortcut,
  resolveShortcut,
} from "../src/config.js";

void describe("shortcut configuration", () => {
  void it("uses Ctrl+Alt+B by default", () => {
    assert.equal(DEFAULT_SHORTCUT, "ctrl+alt+b");
    assert.equal(resolveShortcut({}), DEFAULT_SHORTCUT);
  });

  void it("normalizes supported shortcuts", () => {
    assert.equal(normalizeShortcut(" CTRL+SHIFT+B "), "ctrl+shift+b");
    assert.equal(normalizeShortcut("alt+pageup"), "alt+pageUp");
    assert.equal(formatShortcut("ctrl+alt+b"), "Ctrl+Alt+B");
  });

  void it("rejects malformed shortcuts", () => {
    for (const value of [
      "",
      "ctrl+ctrl+b",
      "meta+b",
      "ctrl+unknown",
      "ctrl+b",
      "ctrl+",
      42,
      ["ctrl+b"],
    ]) {
      assert.equal(normalizeShortcut(value), undefined, String(value));
    }
  });

  void it("uses a valid configured shortcut", () => {
    assert.equal(
      resolveShortcut({ "pi-bg-task": { shortcut: "ctrl+shift+b" } }),
      "ctrl+shift+b",
    );
  });

  void it("warns and falls back for an invalid namespace", () => {
    const warnings: string[] = [];
    assert.equal(
      resolveShortcut({ "pi-bg-task": "ctrl+b" }, warnings),
      DEFAULT_SHORTCUT,
    );
    assert.equal(warnings.length, 1);
    assert.match(warnings[0], /invalid pi-bg-task settings/);
  });

  void it("warns and falls back for an invalid shortcut", () => {
    const warnings: string[] = [];
    assert.equal(
      resolveShortcut({ "pi-bg-task": { shortcut: "ctrl+ctrl+b" } }, warnings),
      DEFAULT_SHORTCUT,
    );
    assert.equal(warnings.length, 1);
    assert.match(warnings[0], /invalid shortcut/);
  });
});
