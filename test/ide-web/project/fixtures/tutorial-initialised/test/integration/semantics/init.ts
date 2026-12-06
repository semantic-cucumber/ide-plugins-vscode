import { initSemantics } from '@semantic-cucumber/cucumber';
import { back } from '@semantic-cucumber/system';

// Les variables que la suite lit déjà, avec ses propres valeurs par défaut.
const env = process.env;
const infra = back({ baseUrl: 'http://localhost:3000' })
  .withDatabase({
    url: `mysql://${env.SHOP_DB_USER ?? 'root'}@${env.SHOP_DB_HOST ?? 'localhost'}:${env.SHOP_DB_PORT ?? '3306'}/${env.SHOP_DB_NAME ?? 'shop'}`,
  })
  .withApi({ baseUrl: env.WIREMOCK_URL ?? 'http://localhost:8080' });

// Lues aussi par la suite, et rattachées à aucune connexion : SHOP_API_URL, AUTH_SECRET

initSemantics({
  infra,
});
