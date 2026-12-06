import { describe, expect, it } from 'vitest';

import { settingsPage, type SettingsTexts } from '../../src/views/settings-page';

const texts: SettingsTexts = {
  title: 'Réglages de Semantic Cucumber',
  lead: 'Ce que montre l’extension.',
  saveFor: 'Enregistrer pour',
  workspace: 'Cet espace de travail',
  workspaceTitle: 'Dans .vscode/settings.json',
  noWorkspace: 'Aucun espace de travail ouvert',
  user: 'Moi',
  userTitle: 'Dans vos réglages',
  density: 'Densité',
  custom: 'Personnalisé : votre choix ci-dessous.',
  project: 'Projet',
  reset: 'Rétablir',
  backTo: 'Revenir à',
};

describe('the page of the settings', () => {
  const page = settingsPage({ cspSource: 'vscode-resource:', codiconsHref: 'codicon.css', nonce: 'n0nce' }, texts);
  const script = /<script nonce="n0nce">([\s\S]*)<\/script>/.exec(page)![1]!;

  it('runs only its own script, which compiles and asks for the state once loaded', () => {
    expect(page).toContain("script-src 'nonce-n0nce'");
    expect(() => new Function('acquireVsCodeApi', 'document', 'window', script)).not.toThrow();
    expect(script).toContain("post({ type: 'ready' })");
  });

  it('says to a screen reader which destination and which density are chosen', () => {
    expect(script).toContain("'aria-pressed': String(state.target === 'workspace')");
    expect(script).toContain("'aria-pressed': String(state.target === 'user')");
    expect(script).toContain("'aria-pressed': String(state.preset === preset.id)");
  });

  it('names a density and a setting by their title alone, their description and key said apart', () => {
    expect(script).toContain("'aria-label': preset.title, 'aria-describedby': 'preset-' + preset.id");
    expect(script).toContain("element('span', { id: 'preset-' + preset.id }, preset.description)");
    expect(script).toContain("'aria-describedby': id + '-description ' + id + '-key'");
    expect(script).toContain("element('span', { class: 'key', id: id + '-key', 'aria-hidden': 'true' }, setting.key)");
    expect(script).toContain("element('p', { class: 'description', id: id + '-description' }, setting.description)");
  });

  it('says its own words in the language given', () => {
    expect(page).toContain('<h1>Réglages de Semantic Cucumber</h1>');
    expect(page).toContain('<h2>Densité</h2>');
    expect(script).toContain('"custom":"Personnalisé : votre choix ci-dessous."');
  });
});
