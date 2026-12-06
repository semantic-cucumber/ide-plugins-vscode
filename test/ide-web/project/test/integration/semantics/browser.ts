import { front } from '@semantic-cucumber/playwright';

export const infra = front({
  baseUrl: process.env['APP_BASE_URL'] ?? 'http://127.0.0.1:8123',
  headless: process.env['HEADLESS'] !== 'false',
  replay: process.env['REPLAY'] === 'true',
});
