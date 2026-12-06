import { describe, expect, it } from 'vitest';

import { BOX_STYLES, BOX_WIRES_SCRIPT } from '../../src/views/box-assets';

describe('the Box shared by the views', () => {
  it('compiles', () => {
    expect(() => new Function('document', 'window', 'ResizeObserver', BOX_WIRES_SCRIPT)).not.toThrow();
  });

  it('shrinks a Box wider than its view from its left edge: shrunk around its centre, a Box held at the left ran past the right edge', () => {
    expect(BOX_WIRES_SCRIPT).toContain("stage.style.transformOrigin = scale < 1 ? 'top left' : 'top center'");
  });

  it('draws the wire back to the actor failed when the act got a status the scenario did not expect', () => {
    expect(BOX_WIRES_SCRIPT).toContain("paths += wire(http && http.classList.contains('unexpected') ? 'ko' : 'call', curveV(c.cx + 18, c.t, a.cx + 18, a.b));");
  });

  it('shrinks a Box no further than it stays readable, the rest of it reached by scrolling within its frame', () => {
    expect(BOX_WIRES_SCRIPT).toContain('const scale = Math.max(SMALLEST_SCALE, Math.min(1, room / stage.offsetWidth))');
    expect(BOX_WIRES_SCRIPT).toContain('const SMALLEST_SCALE = 0.75');
    expect(BOX_STYLES).toMatch(/\.viewport \{[^}]*overflow: auto/);
    expect(BOX_WIRES_SCRIPT).toContain("stage.style.marginRight = scale < 1 ? -stage.offsetWidth * (1 - scale) + 'px' : ''");
  });

  it('scrolls the Box with the hand, grabbed anywhere but on what a click or a drag acts on', () => {
    expect(BOX_WIRES_SCRIPT).toContain("event.target.closest('a, button, input, textarea, [data-step], [data-item], [data-observe]')");
    expect(BOX_WIRES_SCRIPT).toContain('grab.across.scrollLeft = grab.left - (event.clientX - grab.x)');
    expect(BOX_WIRES_SCRIPT).toContain('grab.down.scrollTop = grab.top - (event.clientY - grab.y)');
    expect(BOX_STYLES).toContain('.viewport { cursor: grab; }');
    expect(BOX_STYLES).toContain('.panning, .panning * { cursor: grabbing !important; user-select: none; }');
  });
});
