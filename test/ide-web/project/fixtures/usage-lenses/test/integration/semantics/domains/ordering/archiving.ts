import { UseCases } from '@semantic-cucumber/cucumber';

export const archiveOrder = UseCases.create({
  description: 'Archive an order',
  http: {
    route: { method: 'POST', path: '/orders/:id/archive' },
    access: 'authenticated',
    exec: (http, { orderId }: { orderId: string }) => http.call({ params: { id: orderId } }),
  },
});
