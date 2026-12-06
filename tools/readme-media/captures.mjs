import { join } from 'node:path';

import { openForTheReadme, openTheBrowser, runCommand } from './recorder.mjs';

const [project, outputFolder] = process.argv.slice(2);
if (project === undefined || outputFolder === undefined) {
  console.error('Usage: node tools/readme-media/captures.mjs <copy of orders opened by the server> <output folder>');
  process.exit(1);
}

const FEATURES = 'test/integration/features/ordering';
const inThePanel = (page) => page.frameLocator('iframe.webview.ready').frameLocator('iframe#active-frame');
const stepInTheEditor = (page, step) => page.locator(`.view-lines .view-line:has-text(${JSON.stringify(step)}) span span`).last();

async function featureFile(page) {
  await openForTheReadme(page, project, `${FEATURES}/place-order.feature`);
  await stepInTheEditor(page, 'an order of 2 "mug-blue" is recorded for Alice as "CONFIRMED"').hover();
  await page.locator('.monaco-hover').filter({ hasText: 'db:orders' }).waitFor();
  await page.waitForTimeout(800);
}

async function useCaseCases(page) {
  await openForTheReadme(page, project, 'test/integration/semantics/domains/ordering/use-cases.ts');
  await page.locator('.codelens-decoration:has-text("cases")').first().waitFor();
  await page.waitForTimeout(800);
}

async function settings(page) {
  await openForTheReadme(page, project, `${FEATURES}/place-order.feature`);
  await runCommand(page, 'Semantic Cucumber: Settings');
  await inThePanel(page).locator('body').waitFor();
  await page.waitForTimeout(2000);
}

async function definitionWizard(page) {
  await openForTheReadme(page, project, `${FEATURES}/reserve-stock.feature`);
  await stepInTheEditor(page, 'inventory cannot reserve the stock').hover();
  await page.locator('.monaco-hover a:has-text("Create a definition")').click();
  for (const answer of ['Declare an API down', 'inventory · reserveStock', "That's all"]) {
    await inThePanel(page).getByRole('option', { name: answer, exact: false }).click();
  }
  await inThePanel(page).getByRole('option', { name: 'ordering.steps.ts', exact: false }).waitFor();
  await page.mouse.move(10, 400);
  await page.waitForTimeout(1200);
}

async function definitionWritten(page) {
  await inThePanel(page).getByRole('option', { name: 'ordering.steps.ts', exact: false }).click();
  await inThePanel(page).getByRole('button', { name: 'Create', exact: true }).click();
  await page.locator('.monaco-editor[data-uri$="ordering.steps.ts"] .view-line:has-text("inventory cannot reserve the stock")').first().waitFor({ timeout: 30_000 });
  await page.waitForTimeout(1500);
}

const { browser, page } = await openTheBrowser(2);
const shots = [
  ['01-feature-file.png', featureFile],
  ['06-use-case-cases.png', useCaseCases],
  ['08-settings.png', settings],
  ['03-definition-wizard.png', definitionWizard],
  ['04-definition-written.png', definitionWritten],
];
try {
  for (const [file, arrange] of shots) {
    await arrange(page);
    await page.screenshot({ path: join(outputFolder, file) });
    console.log(file);
  }
} finally {
  await browser.close();
}
