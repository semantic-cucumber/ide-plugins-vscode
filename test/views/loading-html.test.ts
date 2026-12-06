import { describe, expect, it } from 'vitest';

import { loadingIndicator, loadingPage } from '../../src/views/loading-html';

describe('what a view shows while the server answers', () => {
  it('is a spinner in the colour of the theme’s progress bar, with its words, announced to screen readers', () => {
    const indicator = loadingIndicator('Loading <the Box>…');

    expect(indicator).toContain('role="status"');
    expect(indicator).toContain('<span class="spinner"></span>');
    expect(indicator).toContain('Loading &#60;the Box&#62;…');
  });

  it('is a whole page for a panel opened before its view, which runs no script', () => {
    const page = loadingPage('Loading…');

    expect(page).toContain("default-src 'none'; style-src 'unsafe-inline';");
    expect(page).not.toContain('<script');
    expect(page).toContain('var(--vscode-progressBar-background');
    expect(page).toContain('prefers-reduced-motion');
    expect(page).toContain(loadingIndicator('Loading…'));
  });
});
