
      import { Systems } from '@semantic-cucumber/system';
      export const customers = Systems.ExternalAPI.create({ backend: 'customers', name: 'profiles', operations: { addAddress } });
    