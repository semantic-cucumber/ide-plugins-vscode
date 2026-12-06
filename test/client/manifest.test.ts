import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { REPORT_FILES } from '../../src/client/report-files';

interface Manifest {
  readonly activationEvents: readonly string[];
  readonly contributes: { readonly configuration: readonly { readonly properties: Record<string, { readonly default?: unknown }> }[] };
  readonly capabilities?: { readonly untrustedWorkspaces?: { readonly supported: boolean | string; readonly description?: string } };
}

const manifest = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')) as Manifest;
const words = JSON.parse(readFileSync(new URL('../../package.nls.json', import.meta.url), 'utf8')) as Record<string, string>;

describe('the extension wakes up', () => {
  it('in a workspace holding a project or a feature, and nowhere else', () => {
    expect([...manifest.activationEvents].sort()).toEqual(['workspaceContains:**/*.feature', 'workspaceContains:**/semantic-cucumber.json']);
  });

  it('only in a trusted workspace, saying why, since it runs the project’s own lib', () => {
    const untrusted = manifest.capabilities?.untrustedWorkspaces;
    expect(untrusted?.supported).toBe(false);
    expect(words[untrusted?.description?.replace(/%/g, '') ?? '']).toMatch(/semantic-cucumber/);
  });
});

describe('the report the extension opens', () => {
  it('is the one the lib writes, reports/semantic-report.html, the setting defaulting to it', () => {
    const report = manifest.contributes.configuration.find((section) => 'semanticCucumber.report' in section.properties)?.properties['semanticCucumber.report'];

    expect(REPORT_FILES).toBe('**/semantic-report.html');
    expect(report?.default).toBe(REPORT_FILES);
  });
});
