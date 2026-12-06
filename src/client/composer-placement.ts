export type ComposerPlacement = 'beside' | 'tab';

/** The narrowest screen, in CSS pixels, that holds the editor and the Box side by side: a laptop's is narrower. */
const DESK_SCREEN_WIDTH = 1920;

/** Where the composer opens: where the author said, else beside the editor on a desk screen and in a tab on a laptop. */
export function composerPlacement(setting: string | undefined, screenWidth: number | undefined): ComposerPlacement {
  if (setting === 'beside' || setting === 'tab') return setting;
  return screenWidth !== undefined && screenWidth < DESK_SCREEN_WIDTH ? 'tab' : 'beside';
}
