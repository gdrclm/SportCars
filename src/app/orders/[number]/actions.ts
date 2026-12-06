'use server';

import { notFound, redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { digest, getGuestOrder } from '@/lib/orders';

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
