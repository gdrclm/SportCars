import { z } from 'zod';

export const paymentMethods = {
  INVOICE: 'Счёт на оплату',
  CARD: 'Банковская карта',
  SBP: 'Система быстрых платежей (СБП)',
} as const;

export const guestKey = z.string().regex(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
export const orderNumberPattern = /^SC-[A-F0-9]{16}$/;

export const checkoutInput = z.object({
  accessKey: guestKey,
  items: z.array(z.object({
    id: z.string().min(1).max(64),
    priceRub: z.number().int().positive(),
  })).min(1).max(4).refine(items => new Set(items.map(item => item.id)).size === items.length),
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().regex(/^\+?[0-9 ()-]{7,30}$/)
    .refine(phone => /^\d{7,15}$/.test(phone.replace(/\D/g, ''))),
  email: z.string().trim().max(254).email().or(z.literal('')),
  paymentMethod: z.enum(['INVOICE', 'CARD', 'SBP']),
  demoConsent: z.literal(true),
});
