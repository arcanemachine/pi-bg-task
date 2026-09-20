import {
  getAgentDir,
  SettingsManager,
  type ExtensionAPI,
} from "@earendil-works/pi-coding-agent";

export type Shortcut = Parameters<ExtensionAPI["registerShortcut"]>[0];

export const DEFAULT_SHORTCUT = "ctrl+alt+b" as Shortcut;
export const SETTINGS_KEY = "pi-bg-task";

const MODIFIERS = new Set(["ctrl", "shift", "alt", "super"]);
const BASE_KEYS = new Map<string, string>([
  ...Array.from({ length: 26 }, (_, index) => {
    const key = String.fromCharCode(97 + index);
    return [key, key] as const;
  }),
  ...Array.from({ length: 10 }, (_, index) => {
    const key = String(index);
    return [key, key] as const;
  }),
  ["`", "`"],
  ["-", "-"],
  ["=", "="],
  ["[", "["],
  ["]", "]"],
  ["\\", "\\"],
  [";", ";"],
  ["'", "'"],
  [",", ","],
  [".", "."],
  ["/", "/"],
  ["!", "!"],
  ["@", "@"],
  ["#", "#"],
  ["$", "$"],
  ["%", "%"],
  ["^", "^"],
  ["&", "&"],
  ["*", "*"],
  ["(", "("],
  [")", ")"],
  ["_", "_"],
  ["+", "+"],
  ["|", "|"],
  ["~", "~"],
  ["{", "{"],
  ["}", "}"],
  [":", ":"],
  ["<", "<"],
  [">", ">"],
  ["?", "?"],
  ["escape", "escape"],
  ["esc", "esc"],
  ["enter", "enter"],
  ["return", "return"],
  ["tab", "tab"],
  ["space", "space"],
  ["backspace", "backspace"],
  ["delete", "delete"],
  ["insert", "insert"],
  ["clear", "clear"],
  ["home", "home"],
  ["end", "end"],
  ["pageup", "pageUp"],
  ["pagedown", "pageDown"],
  ["up", "up"],
  ["down", "down"],
  ["left", "left"],
  ["right", "right"],
  ...Array.from({ length: 12 }, (_, index) => {
    const key = `f${index + 1}`;
    return [key, key] as const;
  }),
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function normalizeShortcut(value: unknown): Shortcut | undefined {
  if (typeof value !== "string") return undefined;

  const input = value.trim().toLowerCase();
  if (!input) return undefined;

  const modifiers: string[] = [];
  let base = input;
  while (true) {
    const separator = base.indexOf("+");
    if (separator <= 0) break;
    const modifier = base.slice(0, separator);
    if (!MODIFIERS.has(modifier) || modifiers.includes(modifier)) {
      return undefined;
    }
    modifiers.push(modifier);
    base = base.slice(separator + 1);
  }

  const canonicalBase = BASE_KEYS.get(base);
  if (!canonicalBase) return undefined;
  const shortcut = (
    modifiers.length > 0
      ? `${modifiers.join("+")}+${canonicalBase}`
      : canonicalBase
  ) as Shortcut;
  return shortcut === "ctrl+b" ? undefined : shortcut;
}

export function formatShortcut(shortcut: Shortcut): string {
  let remaining: string = shortcut;
  const labels: string[] = [];
  while (true) {
    const separator = remaining.indexOf("+");
    if (separator <= 0) break;
    const modifier = remaining.slice(0, separator);
    if (!MODIFIERS.has(modifier)) break;
    labels.push(`${modifier[0].toUpperCase()}${modifier.slice(1)}`);
    remaining = remaining.slice(separator + 1);
  }

  const baseLabel = remaining
    ? `${remaining[0].toUpperCase()}${remaining.slice(1)}`
    : remaining;
  return [...labels, baseLabel].join("+");
}

export function resolveShortcut(
  globalSettings: unknown,
  warnings: string[] = [],
): Shortcut {
  if (!isRecord(globalSettings)) return DEFAULT_SHORTCUT;

  const namespace = globalSettings[SETTINGS_KEY];
  if (namespace === undefined) return DEFAULT_SHORTCUT;
  if (!isRecord(namespace)) {
    warnings.push(
      `pi-bg-task: invalid ${SETTINGS_KEY} settings; using ${DEFAULT_SHORTCUT}.`,
    );
    return DEFAULT_SHORTCUT;
  }

  if (namespace.shortcut === undefined) return DEFAULT_SHORTCUT;
  const shortcut = normalizeShortcut(namespace.shortcut);
  if (shortcut === undefined) {
    warnings.push(
      `pi-bg-task: invalid shortcut in ${SETTINGS_KEY} settings; using ${DEFAULT_SHORTCUT}.`,
    );
    return DEFAULT_SHORTCUT;
  }
  return shortcut;
}

export function loadConfiguredShortcut(): Shortcut {
  const warnings: string[] = [];
  try {
    const settings = SettingsManager.create(process.cwd(), getAgentDir(), {
      projectTrusted: false,
    });
    const shortcut = resolveShortcut(settings.getGlobalSettings(), warnings);
    for (const warning of warnings) console.warn(warning);
    for (const error of settings.drainErrors()) {
      console.warn(
        `pi-bg-task: could not read ${error.scope} settings: ${error.error.message}`,
      );
    }
    return shortcut;
  } catch (error) {
    console.warn(
      `pi-bg-task: could not read settings; using ${DEFAULT_SHORTCUT}.`,
      error,
    );
    return DEFAULT_SHORTCUT;
  }
}
