'use server';

import { notFound, redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { digest, getGuestOrder } from '@/lib/orders';
import { demoCheckoutEnabled } from '@/lib/storefront';

export async function acknowledgeContract(number: string, fields: FormData) {
  const order = await getGuestOrder(number);
  if (!order) notFound();

  const orderPath = `/orders/${number}`;
  if (order.acknowledgedAt) redirect(orderPath);

  const name = fields.get('name');
  if (typeof name !== 'string' || name.trim() !== order.customerName || fields.get('confirm') !== 'on') {
    redirect(`${orderPath}?confirmation=invalid#contract`);
  }

  const documentDigest = digest(order.contractBody);
  if (fields.get('documentDigest') !== documentDigest) redirect(`${orderPath}?confirmation=changed#contract`);

  await prisma.guestCheckout.updateMany({
    where: { orderId: order.id, acknowledgedAt: null, contractBody: order.contractBody },
    data: { acknowledgedAt: new Date(), acknowledgedDigest: documentDigest },
  });
  redirect(orderPath);
}

export async function simulatePayment(number: string) {
  if (!demoCheckoutEnabled()) notFound();
  const order = await getGuestOrder(number);
  if (!order) notFound();

  const orderPath = `/orders/${number}`;
  const documentDigest = digest(order.contractBody);
  if (!order.acknowledgedAt || order.acknowledgedDigest !== documentDigest) {
    redirect(`${orderPath}#contract`);
  }

  await prisma.guestCheckout.updateMany({
    where: {
      orderId: order.id,
      contractBody: order.contractBody,
      acknowledgedDigest: documentDigest,
      demoPaidAt: null,
    },
    data: { demoPaidAt: new Date() },
  });
  redirect(`${orderPath}#payment`);
}
