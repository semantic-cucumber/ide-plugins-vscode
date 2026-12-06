export function codeClass(code: string): string {
  return /^[23]/.test(code) ? 'ok' : /^4/.test(code) ? 'client' : 'ko';
}

/**
 * Draws the wires once the cards are laid out, again on every resize: each input into the scenario,
 * the scenario out to each output (dashed when not produced, red when its absence failed the
 * scenario), the actor's call down and the answer back up, the HTTP statuses on the way back. What comes back
 * from an output leaves its right side, goes round the outputs and under the Box, and enters the scenario on the
 * left, where the inputs come in: the lowest output takes the innermost lane, so no such wire crosses another.
 * Geometry is read from offsets, so scaling a wide Box down to the panel keeps the wires in place.
 */
export const BOX_WIRES_SCRIPT = `
let redrawBox = () => {};
(() => {
  // Smaller, the cards no longer read: the Box overflows its frame and is scrolled instead.
  const SMALLEST_SCALE = 0.75;
  const box = (stage, element) => {
    let left = 0, top = 0, node = element;
    while (node && node !== stage) { left += node.offsetLeft; top += node.offsetTop; node = node.offsetParent; }
    return { l: left, t: top, r: left + element.offsetWidth, b: top + element.offsetHeight, cx: left + element.offsetWidth / 2, cy: top + element.offsetHeight / 2 };
  };
  const curveH = (x1, y1, x2, y2) => { const m = (x1 + x2) / 2; return 'M' + x1 + ' ' + y1 + ' C' + m + ' ' + y1 + ' ' + m + ' ' + y2 + ' ' + x2 + ' ' + y2; };
  const curveV = (x1, y1, x2, y2) => { const m = (y1 + y2) / 2; return 'M' + x1 + ' ' + y1 + ' C' + x1 + ' ' + m + ' ' + x2 + ' ' + m + ' ' + x2 + ' ' + y2; };
  const laneThrough = (from, right, lane, left, entry, coreLeft) => {
    const r = 8;
    return 'M' + from.r + ' ' + from.cy + ' L' + (right - r) + ' ' + from.cy + ' Q' + right + ' ' + from.cy + ' ' + right + ' ' + (from.cy + r)
      + ' L' + right + ' ' + (lane - r) + ' Q' + right + ' ' + lane + ' ' + (right - r) + ' ' + lane + ' L' + (left + r) + ' ' + lane + ' Q' + left + ' ' + lane + ' ' + left + ' ' + (lane - r)
      + ' L' + left + ' ' + (entry + r) + ' Q' + left + ' ' + entry + ' ' + (left + r) + ' ' + entry + ' L' + coreLeft + ' ' + entry;
  };
  // Looked up at each drawing: a page may replace its Box, as the composer does at each edit.
  const draw = () => {
    const stage = document.getElementById('stage'), svg = document.getElementById('wires'), core = document.getElementById('core');
    if (!stage || !svg || !core || stage.offsetParent === null) return;
    stage.style.transform = 'none';
    const c = box(stage, core);
    const marker = (kind) => '<marker id="head-' + kind + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="head head-' + kind + '"/></marker>';
    let paths = '<defs>' + ['in', 'out', 'call', 'faded', 'ko', 'unchecked'].map(marker).join('') + '</defs>';
    const wire = (kind, d) => '<path class="wire wire-' + kind + '" d="' + d + '" marker-end="url(#head-' + kind + ')"/>';
    const faded = (card) => card.classList.contains('notProduced') || card.classList.contains('absence') || card.classList.contains('undefined');
    stage.querySelectorAll('.in .card').forEach((card) => { const r = box(stage, card); paths += wire(faded(card) ? 'faded' : 'in', curveH(r.r, r.cy, c.l, c.cy)); });
    stage.querySelectorAll('.out .card').forEach((card) => {
      const r = box(stage, card);
      const failed = card.classList.contains('failed');
      const kind = failed ? 'ko' : faded(card) ? 'faded' : card.classList.contains('unchecked') ? 'unchecked' : 'out';
      paths += wire(kind, curveH(c.r, c.cy, r.l, r.cy));
    });
    const lowest = Math.max(c.b, ...Array.from(stage.querySelectorAll('.side')).map((side) => box(stage, side).b));
    const rightmost = Math.max(c.r, ...Array.from(stage.querySelectorAll('.out .card')).map((card) => box(stage, card).r));
    Array.from(stage.querySelectorAll('.return'))
      .map((label) => ({ label, card: stage.querySelector('.out .card[data-answer="' + label.dataset.return + '"]') }))
      .filter((each) => each.card !== null)
      .map((each) => ({ label: each.label, from: box(stage, each.card) }))
      .sort((a, b) => b.from.cy - a.from.cy)
      .forEach(({ label, from }, rank) => {
        const right = rightmost + 16 + rank * 16, lane = lowest + 22 + rank * 26, left = c.l - 34 - rank * 16, entry = Math.min(c.b - 10, c.cy + 18 - rank * 14);
        label.style.left = (left + right) / 2 + 'px'; label.style.top = lane + 'px';
        paths += wire(label.classList.contains('down') ? 'ko' : 'faded', laneThrough(from, right, lane, left, entry, c.l));
      });
    const triggers = stage.querySelector('.triggers');
    if (triggers) {
      const a = box(stage, triggers);
      if (stage.classList.contains('by-event')) {
        paths += wire('call', curveV(a.cx, a.b, c.cx, c.t));
      } else {
        paths += wire('call', curveV(a.cx - 18, a.b, c.cx - 18, c.t));
        const http = document.getElementById('http');
        paths += wire(http && http.classList.contains('unexpected') ? 'ko' : 'call', curveV(c.cx + 18, c.t, a.cx + 18, a.b));
        if (http) { http.style.left = (c.cx + 18 + a.cx + 18) / 2 + 'px'; http.style.top = (c.t + a.b) / 2 + 'px'; }
      }
    }
    svg.setAttribute('width', stage.offsetWidth); svg.setAttribute('height', stage.offsetHeight);
    svg.innerHTML = paths;
    const room = stage.parentElement.clientWidth;
    const scale = Math.max(SMALLEST_SCALE, Math.min(1, room / stage.offsetWidth));
    stage.style.transformOrigin = scale < 1 ? 'top left' : 'top center';
    stage.style.transform = scale < 1 ? 'scale(' + scale + ')' : 'none';
    // A transform leaves the layout at full width: the frame would scroll on past the shrunk Box.
    stage.style.marginRight = scale < 1 ? -stage.offsetWidth * (1 - scale) + 'px' : '';
    stage.style.marginLeft = scale < 1 ? '0' : '';
    stage.parentElement.style.height = stage.offsetHeight * scale + 'px';
  };
  redrawBox = draw;
  new ResizeObserver(draw).observe(document.body);
  draw();
  const scrollerOf = (node, across) => {
    for (let at = node; at && at !== document.body; at = at.parentElement) {
      const style = getComputedStyle(at);
      const scrolls = across ? /auto|scroll/.test(style.overflowX) && at.scrollWidth > at.clientWidth : /auto|scroll/.test(style.overflowY) && at.scrollHeight > at.clientHeight;
      if (scrolls) return at;
    }
    return document.scrollingElement;
  };
  let grab = undefined;
  document.addEventListener('mousedown', (event) => {
    const viewport = event.button === 0 && event.target instanceof Element ? event.target.closest('.viewport') : null;
    if (!viewport || event.target.closest('a, button, input, textarea, [data-step], [data-item], [data-observe]')) return;
    const across = scrollerOf(viewport, true), down = scrollerOf(viewport, false);
    grab = { across, down, x: event.clientX, y: event.clientY, left: across.scrollLeft, top: down.scrollTop };
    document.body.classList.add('panning');
    event.preventDefault();
  });
  document.addEventListener('mousemove', (event) => {
    if (!grab) return;
    grab.across.scrollLeft = grab.left - (event.clientX - grab.x);
    grab.down.scrollTop = grab.top - (event.clientY - grab.y);
  });
  document.addEventListener('mouseup', () => {
    grab = undefined;
    document.body.classList.remove('panning');
  });
  document.addEventListener('click', (event) => {
    if (!event.target.closest('#core') || event.target.closest('a')) return;
    const gherkin = document.getElementById('gherkin');
    if (gherkin) gherkin.hidden = !gherkin.hidden;
  });
})();
`;

export const BOX_STYLES = `
  .muted, .empty { color: var(--muted); }
  .empty { font-style: italic; font-size: .9em; }
  .viewport { margin: 8px 16px 0; padding: 28px 16px; border-radius: 10px; background: var(--vscode-editor-background); border: 1px solid var(--line);
    box-shadow: 0 12px 40px rgba(0,0,0,.35); overflow: auto; box-sizing: content-box; }
  .viewport { cursor: grab; }
  .panning, .panning * { cursor: grabbing !important; user-select: none; }
  .stage { position: relative; display: grid; grid-template-columns: auto auto auto; grid-template-areas: ". triggers ." "in core out";
    column-gap: 96px; row-gap: 96px; align-items: center; justify-items: center; width: max-content; margin: 0 auto; }
  .stage.has-returns { padding-right: calc(var(--returns) * 16px + 18px); padding-bottom: calc(var(--returns) * 26px + 18px); }
  .return { position: absolute; transform: translate(-50%, -50%); z-index: 2; padding: 1px 8px; border-radius: 999px; background: var(--card); border: 1px solid var(--line);
    font-size: .75em; font-weight: 600; font-variant-numeric: tabular-nums; color: var(--muted); cursor: help; }
  .return.down { color: var(--ko); }
  .wires { position: absolute; left: 0; top: 0; pointer-events: none; overflow: visible; }
  .wire { fill: none; stroke-width: 2; }
  .wire-in { stroke: var(--ok); } .wire-out { stroke: var(--accent); } .wire-call { stroke: var(--muted); }
  .wire-faded { stroke: var(--muted); stroke-dasharray: 4 3; } .wire-ko { stroke: var(--ko); stroke-dasharray: 5 3; } .wire-unchecked { stroke: var(--warn); stroke-dasharray: 2 3; }
  .head-in { fill: var(--ok); } .head-out { fill: var(--accent); } .head-call, .head-faded { fill: var(--muted); } .head-ko { fill: var(--ko); } .head-unchecked { fill: var(--warn); }
  .triggers { grid-area: triggers; display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
  .side { display: flex; flex-direction: column; gap: 10px; }
  .side.in { grid-area: in; justify-self: start; } .side.out { grid-area: out; justify-self: end; align-items: flex-end; }
  .side.drop-column { align-self: stretch; justify-content: center; padding-top: 12px; padding-bottom: 12px; border-radius: 10px; }
  .side.out.drop-column { margin-left: -72px; padding-left: 72px; }
  .side.in.drop-column { margin-right: -72px; padding-right: 72px; }
  .side-title { font-size: .72em; text-transform: uppercase; letter-spacing: .06em; color: var(--muted); font-weight: 700; }
  .card, .trigger { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; width: 150px; min-height: 118px;
    box-sizing: border-box; padding: 8px 6px; border: 1px solid var(--line); border-radius: 10px; background: var(--card); text-align: center; position: relative; z-index: 1; }
  .trigger { min-height: 0; padding: 10px 16px; width: auto; min-width: 120px; }
  .card-icon { font-size: 22px !important; color: var(--accent); }
  .card-name { font-weight: 600; font-size: .85em; line-height: 1.2; overflow-wrap: anywhere; }
  .card-type { font-size: .65em; text-transform: uppercase; letter-spacing: .05em; color: var(--muted); font-weight: 700; }
  .card-label { font-size: .78em; color: var(--muted); line-height: 1.2; overflow-wrap: anywhere; }
  .card.notProduced { border-style: dashed; opacity: .6; } .card.notProduced .card-icon { color: var(--muted); }
  .card.failed { border: 1px dashed var(--ko); } .card.failed .card-icon, .card.failed .card-label { color: var(--ko); }
  .card.unchecked { border: 1px dashed var(--warn); } .card.unchecked .card-icon, .card.unchecked .card-label { color: var(--warn); }
  .card.absence .card-icon { color: var(--muted); }
  .payload { margin-top: 2px; border: 0; background: transparent; color: var(--vscode-textLink-foreground); cursor: pointer; font: inherit; font-size: .78em; padding: 0; }
  .core { grid-area: core; position: relative; z-index: 1; min-width: 200px; max-width: 260px; padding: 14px 18px; text-align: center; cursor: pointer;
    border: 2px solid var(--accent); border-radius: 12px; background: color-mix(in srgb, var(--accent) 10%, var(--vscode-editor-background)); }
  .core-kind { font-size: .68em; letter-spacing: .1em; font-weight: 700; color: var(--accent); margin-top: 6px; }
  .core-name { font-weight: 600; margin: 4px 0 2px; } .core-sub { font-size: .82em; color: var(--muted); margin-top: 2px; }
  .core-also { font-size: .85em; margin: 1px 0; }
  .core-hint { font-size: .75em; color: var(--muted); margin-top: 6px; }
  .pill { display: inline-flex; gap: 4px; align-items: center; padding: 1px 8px; border-radius: 10px; font-size: .8em; border: 1px solid currentColor; }
  .pill.passed { color: var(--ok); } .pill.failed { color: var(--ko); }
  .http { position: absolute; transform: translate(-50%, -50%); z-index: 2; display: flex; flex-direction: column; align-items: center; padding: 4px 10px;
    background: var(--card); border: 2px solid var(--line); border-radius: 10px; }
  .http-code { font-weight: 700; font-size: 1.3em; line-height: 1; font-variant-numeric: tabular-nums; }
  .http.unexpected { border-color: var(--ko); }
  .http-label { font-size: .55em; text-transform: uppercase; letter-spacing: .06em; color: var(--muted); font-weight: 700; }
  .ok { color: var(--ok); } .client { color: var(--warn); } .ko { color: var(--ko); }
  .stubs { margin: 10px 16px 0; color: var(--warn); font-size: .9em; }
  .gherkin { margin: 12px 16px 0; padding: 12px 16px; border-radius: 8px; background: var(--vscode-editor-background); border: 1px solid var(--line); }
  .gherkin ol { margin: 0; padding-left: 22px; } .gherkin li { margin: 3px 0; }
  .gherkin li.plain { opacity: .55; } .gherkin li.failed { color: var(--ko); }
  .step-status { display: inline-flex; gap: 3px; align-items: center; margin-left: 8px; font-size: .78em; color: var(--muted); }
  .step-status.passed { color: var(--ok); } .step-status.failed { color: var(--ko); }
  .said-apart { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  .gherkin h3 { font-size: .8em; text-transform: uppercase; letter-spacing: .06em; color: var(--muted); margin: 12px 0 6px; }
  .role { display: inline-block; min-width: 60px; margin-right: 6px; font-size: .72em; text-transform: uppercase; color: var(--muted); }
  .message { color: var(--ko); white-space: pre-wrap; }
  .request { margin: 4px 0; } .request summary { cursor: pointer; }
  .http-inline { font-weight: 700; }
`;
