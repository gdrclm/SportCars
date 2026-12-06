import { Cart } from '@/components/cart';
import { demoCheckoutEnabled, getStorefront } from '@/lib/storefront';

export const dynamic = 'force-dynamic';

export default async function CartPage() {
  const cars = await getStorefront();
  return <Cart cars={cars} checkoutEnabled={demoCheckoutEnabled()} />;
}
