import type { SettingsView } from '@semantic-cucumber/cucumber/lsp-protocol';

export type SettingsTarget = 'workspace' | 'user';

/** A setting of the client's own, not the server's: where it finds Node, the report. */
export interface ClientSetting {
  readonly key: string;
  readonly title: string;
  readonly description: string;
  readonly value: string;
  readonly defaultValue: string;
  /** What it found with it, to check that it points where it should. */
  readonly detected?: string;
}

export interface SettingsState {
  readonly target: SettingsTarget;
  readonly hasWorkspace: boolean;
  /** The preset the display settings make, absent when they make none: « Custom ». */
  readonly preset?: string;
  readonly presets: readonly { readonly id: string; readonly title: string; readonly description: string }[];
  readonly sections: readonly { readonly title: string; readonly settings: readonly { readonly key: string; readonly title: string; readonly description: string; readonly example: string; readonly shown: boolean }[] }[];
  readonly project: readonly ClientSetting[];
}

/** The settings the server describes, each on unless turned off, the preset they make, and the client's own. */
export function settingsState(view: SettingsView, shown: Readonly<Record<string, boolean>>, project: readonly ClientSetting[], target: SettingsTarget, hasWorkspace: boolean): SettingsState {
  const keys = view.sections.flatMap((section) => section.settings.map((setting) => setting.key));
  const isShown = (key: string) => shown[key] ?? true;
  const preset = view.presets.find((candidate) => keys.every((key) => isShown(key) === candidate.shown.includes(key)));
  return {
    target,
    hasWorkspace,
    ...(preset === undefined ? {} : { preset: preset.id }),
    presets: view.presets.map(({ id, title, description }) => ({ id, title, description })),
    sections: view.sections.map((section) => ({ title: section.title, settings: section.settings.map((setting) => ({ ...setting, shown: isShown(setting.key) })) })),
    project,
  };
}

/** What a preset sets, setting by setting: `undefined` for a setting left on, its default, so settings.json stays short. */
export function presetValues(view: SettingsView, presetId: string): Record<string, false | undefined> {
  const preset = view.presets.find((candidate) => candidate.id === presetId);
  if (preset === undefined) return {};
  return Object.fromEntries(view.sections.flatMap((section) => section.settings.map((setting) => [setting.key, preset.shown.includes(setting.key) ? undefined : false])));
}
