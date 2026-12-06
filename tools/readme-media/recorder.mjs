import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// The extension's own dependencies hold no Playwright: the web IDE's project lends the library's.
const requireFromTheWebProject = createRequire(fileURLToPath(new URL('../../test/ide-web/project/package.json', import.meta.url)));
const { chromium } = requireFromTheWebProject('playwright');

export const VIEWPORT = { width: 1400, height: 830 };
const SERVER = process.env.IDE_SERVER ?? 'http://127.0.0.1:8123';
const FRAME_INTERVAL_MS = 80;
const POINTER_SPEED_PX_PER_MS = 1.1;

// Playwright draws no mouse in its screenshots: a pointer is drawn in the page, and a ripple shows each click.
const POINTER_SCRIPT = () => {
  if (window !== window.top) return;
  const install = () => {
    if (document.getElementById('readme-pointer')) return;
    const style = document.createElement('style');
    style.textContent = `
      #readme-pointer { position: fixed; left: 0; top: 0; width: 22px; height: 22px; z-index: 2147483647; pointer-events: none;
        transform: translate(-100px, -100px); }
      .readme-ripple { position: fixed; z-index: 2147483646; pointer-events: none; border-radius: 50%;
        border: 3px solid #3794ff; background: rgba(55, 148, 255, 0.18); width: 0; height: 0; transform: translate(-50%, -50%);
        animation: readme-ripple 420ms ease-out forwards; }
      @keyframes readme-ripple { from { width: 6px; height: 6px; opacity: 1; } to { width: 46px; height: 46px; opacity: 0; } }`;
    document.head.append(style);
    const pointer = document.createElement('div');
    pointer.id = 'readme-pointer';
    pointer.innerHTML = '<svg width="22" height="22" viewBox="0 0 22 22"><path d="M2 1 L2 18 L6.5 13.8 L9.6 20.6 L12.6 19.3 L9.6 12.6 L15.6 12.6 Z" fill="#fff" stroke="#000" stroke-width="1.3" stroke-linejoin="round"/></svg>';
    document.body.append(pointer);
  };
  if (document.body) install();
  else document.addEventListener('DOMContentLoaded', install);
};

const wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

/** A browser at the size of the README's media, its pixels as dense as asked. */
export async function openTheBrowser(deviceScaleFactor) {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: VIEWPORT, deviceScaleFactor, colorScheme: 'dark' });
  return { browser, page };
}

/** Runs a command of the palette, by its label. */
export async function runCommand(page, command) {
  await page.keyboard.press('F1');
  await page.keyboard.type(command);
  await page.locator(`.quick-input-list .monaco-list-row:has-text(${JSON.stringify(command)})`).first().click();
  await wait(400);
}

/** Closes the side bars a window opens with: the workbench remembers them from one opening to the next. */
export async function closeTheSideBars(page) {
  if (await page.locator('.part.sidebar').isVisible()) await runCommand(page, 'View: Close Primary Side Bar');
  if (await page.locator('.part.auxiliarybar').isVisible()) await runCommand(page, 'Toggle Secondary Side Bar Visibility');
}

/** Opens a file of a project, once its server answers, with the editor alone on screen. */
export async function openForTheReadme(page, folder, file, answered = '.codelens-decoration a') {
  await page.goto(workbenchAddress(folder, file));
  // A lens is drawn once the project's server answers: before, the editor shows nothing of the extension.
  await page.locator(answered).first().waitFor({ timeout: 120_000 });
  await closeTheSideBars(page);
  await wait(1500);
}

/** Plays a scene in the web IDE while frames are taken, then writes them and their times for `assemble.py`. */
export async function record(name, scene, { outputFolder }) {
  const framesFolder = join(outputFolder, `${name}.frames`);
  rmSync(framesFolder, { recursive: true, force: true });
  mkdirSync(framesFolder, { recursive: true });
  const { browser, page } = await openTheBrowser(1);
  await page.addInitScript(POINTER_SCRIPT);
  const frames = [];
  let recording = false;
  let skipping = false;
  let capturing = Promise.resolve();
  const captureLoop = async () => {
    while (recording) {
      const startedAt = Date.now();
      const file = `${String(frames.length).padStart(4, '0')}.png`;
      try {
        await page.screenshot({ path: join(framesFolder, file) });
        frames.push({ file, at: startedAt, ...(skipping ? { skip: true } : {}) });
      } catch {
        // A navigation can close the page under a screenshot: the next one is taken on the new page.
      }
      const spent = Date.now() - startedAt;
      if (spent < FRAME_INTERVAL_MS) await wait(FRAME_INTERVAL_MS - spent);
    }
  };
  let pointer = { x: VIEWPORT.width * 0.6, y: VIEWPORT.height * 0.6 };
  const drawPointer = (x, y) => page.evaluate(([left, top]) => {
    const element = document.getElementById('readme-pointer');
    if (element) element.style.transform = `translate(${left}px, ${top}px)`;
  }, [x, y]).catch(() => {});
  const centreOf = async (locator) => {
    await locator.waitFor({ state: 'visible', timeout: 60_000 });
    await locator.scrollIntoViewIfNeeded();
    const box = await locator.boundingBox();
    if (box === null) throw new Error(`Nothing to point at: ${locator}`);
    return { x: box.x + Math.min(box.width / 2, 40), y: box.y + box.height / 2 };
  };
  const director = {
    page,
    server: SERVER,
    start: () => { recording = true; capturing = captureLoop(); },
    pause: (milliseconds) => wait(milliseconds),
    async moveTo(locator) {
      await director.glideTo(await centreOf(locator));
    },
    /** Moves the pointer to a point of the page, as a hand would. */
    async glideTo(target) {
      const distance = Math.hypot(target.x - pointer.x, target.y - pointer.y);
      const steps = Math.max(6, Math.round(distance / POINTER_SPEED_PX_PER_MS / 25));
      for (let step = 1; step <= steps; step += 1) {
        const progress = step / steps;
        const eased = progress < 0.5 ? 2 * progress * progress : 1 - (-2 * progress + 2) ** 2 / 2;
        const x = pointer.x + (target.x - pointer.x) * eased;
        const y = pointer.y + (target.y - pointer.y) * eased;
        await page.mouse.move(x, y);
        await drawPointer(x, y);
        await wait(25);
      }
      pointer = target;
      await drawPointer(target.x, target.y);
    },
    async click(locator, { settle = 450, lead = 0 } = {}) {
      await director.moveTo(locator);
      await wait(200);
      await page.evaluate(([left, top]) => {
        const ripple = document.createElement('div');
        ripple.className = 'readme-ripple';
        ripple.style.left = `${left}px`;
        ripple.style.top = `${top}px`;
        document.body.append(ripple);
        setTimeout(() => ripple.remove(), 600);
      }, [pointer.x, pointer.y]);
      await wait(lead);
      await page.mouse.click(pointer.x, pointer.y);
      await wait(settle);
    },
    /** Leaves out of the animation the frames taken until the locator shows: a wait the reader need not sit through. */
    async skipUntil(locator) {
      skipping = true;
      try {
        await locator.waitFor({ state: 'visible', timeout: 60_000 });
        await wait(300);
      } finally {
        skipping = false;
      }
    },
    where: () => ({ ...pointer }),
    async showPointer() { await drawPointer(pointer.x, pointer.y); },
    runCommand: (command) => runCommand(page, command),
  };
  try {
    await scene(director);
  } finally {
    recording = false;
    await capturing;
    await browser.close();
  }
  writeFileSync(join(framesFolder, 'frames.json'), JSON.stringify(frames));
  return framesFolder;
}

/** The address that opens a folder of the server, and a file in it, without the welcome page. */
export function workbenchAddress(folder, file) {
  const host = new URL(SERVER).host;
  const payload = [['skipWelcome', 'true'], ['skipReleaseNotes', 'true'], ...(file === undefined ? [] : [['openFile', `vscode-remote://${host}${folder}/${file}`]])];
  return `${SERVER}/?folder=${encodeURIComponent(folder)}&payload=${encodeURIComponent(JSON.stringify(payload))}`;
}
