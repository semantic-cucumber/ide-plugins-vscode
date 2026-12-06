import { closeTheSideBars, record, workbenchAddress } from './recorder.mjs';

const [project, outputFolder] = process.argv.slice(2);
if (project === undefined || outputFolder === undefined) {
  console.error('Usage: node tools/readme-media/feature-file.mjs <copy of orders opened by the server, with a run> <output folder>');
  process.exit(1);
}

const FEATURE = 'test/integration/features/ordering/place-order.feature';
const lastWordOf = (page, step) => page.locator(`.view-lines .view-line:has-text(${JSON.stringify(step)}) span span`).last();

await record('feature-file', async (director) => {
  const { page } = director;
  const panel = page.frameLocator('iframe.webview.ready').frameLocator('iframe#active-frame');
  await page.goto(workbenchAddress(project, FEATURE));
  // A lens is drawn once the project's server answers: before, the editor shows nothing of the extension.
  await page.locator('.codelens-decoration a:text-is("Box")').first().waitFor({ timeout: 120_000 });
  await closeTheSideBars(page);
  await director.pause(1500);
  director.start();
  await director.showPointer();
  await director.pause(1800);
  await director.moveTo(lastWordOf(page, 'When Alice orders 2 units of "mug-blue"'));
  await page.locator('.monaco-hover').filter({ hasText: 'played by Alice' }).waitFor({ timeout: 30_000 });
  await director.pause(3000);
  await director.moveTo(lastWordOf(page, 'an order of 2 "mug-blue" is recorded for Alice as "CONFIRMED"'));
  await page.locator('.monaco-hover').filter({ hasText: 'db:orders' }).waitFor({ timeout: 30_000 });
  await director.pause(3000);
  // Around the text, not across it: a pointer resting on a step opens its hover.
  const box = page.locator('.codelens-decoration a:text-is("Box")').first();
  const lens = await box.boundingBox();
  const aside = (await page.locator('.view-lines').boundingBox()).x + 900;
  await page.keyboard.press('Escape');
  await director.glideTo({ x: aside, y: director.where().y });
  await director.glideTo({ x: aside, y: lens.y + lens.height / 2 });
  await director.click(box, { lead: 250, settle: 0 });
  await director.skipUntil(panel.locator('.core-name'));
  await director.pause(1500);
  // The outputs are drawn top to bottom: the payload of the orders table is the last one.
  await director.click(panel.getByText('payload').filter({ hasNotText: '×' }).last());
  await director.pause(5000);
}, { outputFolder });
