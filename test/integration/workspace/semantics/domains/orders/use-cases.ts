
      export const listOrders = UseCases.create({
        description: 'List the orders',
        http: {
          route: { method: 'GET', path: '/v1/orders' },
          access: 'authenticated',
          exec: (http, { query = '' }: { query?: string }) => http.call({ query }),
        },
      });
      export const deleteOrder = UseCases.create({
        description: 'Delete an order',
        http: {
          route: { v1: { method: 'DELETE', path: '/v1/orders/:id' }, v2: { method: 'DELETE', path: '/v2/orders/:id' } },
          access: 'authenticated',
          exec: (http, { id }: { id: string }) => http.call({ params: { id } }),
        },
      });
      export const archiveOrder = UseCases.create({
        description: 'Archive an order',
        http: {
          route: { current: { method: 'POST', path: '/v2/orders/archive' }, legacy: { path: '/v1/archive', method: 'POST' } },
          access: 'authenticated',
          exec: (http) => http.call(),
        },
      });
      export const closeEveryOngoing = UseCases.create({
        description: 'Close every ongoing shipment of a customer',
        http: {
          route: { method: 'POST', path: '/v1/shipments/close' },
          access: 'authenticated',
          exec: (http, { customerId }: { customerId: string }) => http.call(),
        },
      });
    