/** Entirely fictional sample data for the FE-060 prototype. */
import type { JsonValue } from '../components/JsonTreeViewer.tsx';

export const sampleData: JsonValue = {
  customer: { id: 'CUS-1042', name: 'Northwind Garden Supply', status: 'active', contact: { email: 'maya@example.test', phone: '+1-555-0104' } },
  orders: [
    { id: 'ORD-9001', total: 248.5, currency: 'USD', items: [{ sku: 'POT-12', quantity: 2 }, { sku: 'SOIL-05', quantity: 4 }] },
    { id: 'ORD-9002', total: 79.99, currency: 'USD', items: [{ sku: 'SEED-31', quantity: 3 }] }
  ],
  preferences: { newsletter: false, channels: ['email', 'sms'], note: null }
};
