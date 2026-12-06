import { closeTheSideBars, record, workbenchAddress } from './recorder.mjs';

const [project, outputFolder] = process.argv.slice(2);
if (project === undefined || outputFolder === undefined) {
  console.error('Usage: node tools/readme-media/red-to-the-cause.mjs <copy prepared by prepare-red-copy.sh> <output folder>');
  process.exit(1);
}

const FEATURE = 'test/integration/features/ordering/refund-during-outage.feature';
const SCENARIO = 'Support refunds a cancelled order';

await record('red-to-the-cause', async (director) => {
  const { page } = director;
  const panel = page.frameLocator('iframe.webview.ready').frameLocator('iframe#active-frame');
  await page.goto(workbenchAddress(project, FEATURE));
  // A lens is drawn once the project's server answers: before, the gutter offers no run.
  await page.locator('.codelens-decoration a').first().waitFor({ timeout: 120_000 });
  await closeTheSideBars(page);
  await director.pause(1500);
  director.start();
  await director.showPointer();
  await director.pause(1000);
  await director.click(page.locator(`.codicon-testing-run-icon:left-of(.view-line:has-text(${JSON.stringify(`Scenario: ${SCENARIO}`)}))`).first());
  await page.locator('.glyph-margin-widgets .cgmr:not(.codicon-testing-run-icon):not(.codicon-testing-run-all-icon)').first().waitFor({ timeout: 60_000 });
  await director.pause(2000);
  // The editor reads the run's model again when the feature is opened again: its lens then opens the Box.
  await director.runCommand('View: Close Editor');
  await page.keyboard.press('F1');
  // The palette opens on its commands: without their prefix, it looks for a file.
  await page.keyboard.press('Backspace');
  await page.keyboard.type('refund-during-outage.feature');
  await page.locator('.quick-input-list .monaco-list-row').first().click();
  await director.pause(1500);
  const box = page.locator('.codelens-decoration a:text-is("Box")').first();
  await box.waitFor({ timeout: 30_000 });
  await director.click(box);
  await panel.locator('.core-name').waitFor({ timeout: 30_000 });
  await director.pause(3500);
  const sequence = panel.getByRole('button', { name: 'Sequence', exact: true });
  await director.click(sequence);
  await panel.locator('.seq-view svg text').first().waitFor({ timeout: 30_000 });
  await director.pause(5000);
}, { outputFolder });
