import { closeTheSideBars, record, workbenchAddress } from './recorder.mjs';

const [project, outputFolder] = process.argv.slice(2);
if (project === undefined || outputFolder === undefined) {
  console.error('Usage: node tools/readme-media/migrate-a-step.mjs <copy of orders opened by the server> <output folder>');
  process.exit(1);
}

const FEATURE = 'test/integration/features/ordering/opening-hours.feature';
const STEP = 'the shop is open';
const ANSWERS = ['Set up another system', 'catalog', "That's all", 'ordering.steps.ts'];

await record('migrate-a-step', async (director) => {
  const { page } = director;
  const panel = page.frameLocator('iframe.webview.ready').frameLocator('iframe#active-frame');
  await page.goto(workbenchAddress(project, FEATURE));
  // A lens is drawn once the project's server answers: before, the hover offers nothing to migrate.
  await page.locator('.codelens-decoration a').first().waitFor({ timeout: 120_000 });
  await closeTheSideBars(page);
  await director.pause(1500);
  director.start();
  await director.showPointer();
  await director.pause(800);
  await director.moveTo(page.locator(`.view-lines .view-line:has-text(${JSON.stringify(STEP)}) span span`).last());
  const quickFix = page.locator('.monaco-hover a:has-text("Quick Fix")');
  await quickFix.waitFor();
  await director.pause(1400);
  await director.click(quickFix);
  const migrate = page.getByRole('option', { name: 'Migrate this step' });
  await migrate.waitFor();
  await director.pause(700);
  await director.click(migrate);
  for (const answer of ANSWERS) {
    const option = panel.getByRole('option', { name: answer, exact: false });
    await option.waitFor({ timeout: 30_000 });
    await director.pause(1100);
    await director.click(option);
  }
  const create = panel.getByRole('button', { name: 'Create', exact: true });
  await create.waitFor();
  await director.pause(1800);
  await director.click(create);
  await page.locator(`.monaco-editor[data-uri$="ordering.steps.ts"] .view-line:has-text(${JSON.stringify(STEP)})`).first().waitFor({ timeout: 30_000 });
  await director.pause(3500);
}, { outputFolder });
