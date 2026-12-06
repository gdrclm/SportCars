import { describe, expect, it } from 'vitest';
import { checkoutInput } from './checkout';

const order = {
  accessKey: '8d4685e4-9807-4ee3-bc4b-a001933d3cdf',
  items: [{ id: 'car-01', priceRub: 4_500_000 }],
  name: '  Тестовый Покупатель  ',
  phone: '+7 (000) 000-00-00',
  email: '',
  paymentMethod: 'INVOICE',
  demoConsent: true,
};

describe('guest checkout validation', () => {
  it('accepts a guest without email and trims the name', () => {
    expect(checkoutInput.parse(order)).toMatchObject({ name: 'Тестовый Покупатель', email: '' });
  });

  it('rejects duplicate or empty cart lines', () => {
    expect(checkoutInput.safeParse({ ...order, items: [...order.items, ...order.items] }).success).toBe(false);
    expect(checkoutInput.safeParse({ ...order, items: [] }).success).toBe(false);
  });

  it('requires a valid key, contact phone and explicit demo confirmation', () => {
    expect(checkoutInput.safeParse({ ...order, accessKey: '1234' }).success).toBe(false);
    expect(checkoutInput.safeParse({ ...order, phone: '+-------' }).success).toBe(false);
    expect(checkoutInput.safeParse({ ...order, demoConsent: false }).success).toBe(false);
  });
});
