export type QuickBiteRole = 'customer' | 'admin' | 'delivery'
export type QuickBiteDevice = 'desktop' | 'tablet' | 'mobile'

export type QuickBiteShot = {
  id: string
  title: string
  caption: string
  role: QuickBiteRole
  device: QuickBiteDevice
  preview: string
  original: string
  width: number
  height: number
}

const base = '/images/projects/quickbite/'

function shot(id: string, file: string, title: string, caption: string, role: QuickBiteRole, device: QuickBiteDevice): QuickBiteShot {
  const [width, height] = device === 'desktop' ? [1440, 900] : device === 'tablet' ? [768, 1024] : [390, 844]
  return { id, title, caption, role, device, preview: `${base}${file.replace(/\.png$/, '.webp')}`, original: `${base}${file}`, width, height }
}

// Approved captures from the isolated fictional H2 demonstration. The originals
// are requested only when an image preview opens; normal page views use WebP.
export const quickbiteShots: QuickBiteShot[] = [
  shot('home-desktop', 'customer/quickbite-1440x900-home.png', 'Customer home · desktop', 'The real QuickBite home and public navigation. Its 30-minute promotional graphic is not a measured delivery statistic.', 'customer', 'desktop'),
  shot('menu-desktop', 'customer/quickbite-1440x900-food-menu.png', 'Food menu · desktop', 'The catalog displays food imagery, categories, prices and Add to Cart controls.', 'customer', 'desktop'),
  shot('cart-desktop', 'customer/quickbite-desktop-cart.png', 'Cart · desktop', 'Two fictional items total Rs. 3,200.00 before checkout.', 'customer', 'desktop'),
  shot('checkout-desktop', 'customer/quickbite-desktop-checkout.png', 'Checkout · desktop', 'A fictional delivery address and the persisted two-item cart appear in checkout.', 'customer', 'desktop'),
  shot('orders-desktop', 'customer/quickbite-desktop-orders.png', 'Order history · desktop', 'Customer order #1 appears after delivery in the isolated demonstration.', 'customer', 'desktop'),
  shot('admin-dashboard-desktop', 'admin/quickbite-desktop-admin-dashboard.png', 'Admin dashboard · desktop', 'Order counts and revenue displayed here are fictional H2 demo values, not commercial metrics.', 'admin', 'desktop'),
  shot('admin-foods-desktop', 'admin/quickbite-desktop-admin-foods.png', 'Food management · desktop', 'The implemented Admin form and demo food inventory.', 'admin', 'desktop'),
  shot('admin-categories-desktop', 'admin/quickbite-desktop-admin-categories.png', 'Category management · desktop', 'The Admin category form and fictional demo categories.', 'admin', 'desktop'),
  shot('admin-orders-desktop', 'admin/quickbite-desktop-admin-orders.png', 'Admin orders · desktop', 'This capture shows delivered order #1 and cash on delivery still pending; it does not depict the assignment moment.', 'admin', 'desktop'),
  shot('delivery-assigned-desktop', 'delivery/quickbite-desktop-delivery-assigned.png', 'Assigned orders · desktop', 'Delivery order #1 appears with an acceptance control and pending cash-on-delivery status.', 'delivery', 'desktop'),
  shot('delivery-completed-desktop', 'delivery/quickbite-desktop-delivery-completed.png', 'Completed orders · desktop', 'Delivered order #1 appears in the driver history.', 'delivery', 'desktop'),
  shot('home-mobile', 'mobile/quickbite-mobile-home.png', 'Customer home · mobile', 'The same public experience at the documented 390 × 844 viewport.', 'customer', 'mobile'),
  shot('menu-mobile', 'mobile/quickbite-mobile-food-menu.png', 'Food menu · mobile', 'A two-column mobile catalog with customer navigation.', 'customer', 'mobile'),
  shot('filters-mobile', 'mobile/quickbite-mobile-filters.png', 'Menu filters · mobile', 'The mobile category and sort drawer.', 'customer', 'mobile'),
  shot('cart-mobile', 'mobile/quickbite-mobile-cart.png', 'Cart · mobile', 'The fictional two-item cart before order placement.', 'customer', 'mobile'),
  shot('checkout-mobile', 'mobile/quickbite-mobile-checkout.png', 'Checkout · mobile', 'The 390 × 844 customer checkout with delivery details.', 'customer', 'mobile'),
  shot('payment-mobile', 'mobile/quickbite-mobile-checkout-payment.png', 'Payment choice · mobile', 'Cash on delivery is selected; the card option is explicitly a mock path.', 'customer', 'mobile'),
  shot('admin-dashboard-mobile', 'mobile/quickbite-mobile-admin-dashboard.png', 'Admin dashboard · mobile', 'The Admin dashboard adapts to a narrow viewport; the values are demo data.', 'admin', 'mobile'),
  shot('admin-orders-mobile', 'mobile/quickbite-mobile-admin-orders.png', 'Admin orders · mobile', 'The mobile order management screen shows delivered order #1.', 'admin', 'mobile'),
  shot('delivery-assigned-mobile', 'mobile/quickbite-mobile-delivery-assigned.png', 'Assigned orders · mobile', 'The Delivery view shows assigned order #1 and its acceptance action.', 'delivery', 'mobile'),
  shot('delivery-completed-mobile', 'mobile/quickbite-mobile-delivery-completed.png', 'Completed orders · mobile', 'The Delivery history shows order #1 after completion.', 'delivery', 'mobile'),
  shot('tracking-mobile', 'mobile/quickbite-mobile-order-tracking-delivered.png', 'Delivered tracking · mobile', 'Customer tracking shows order #1 delivered; cash on delivery remains pending.', 'customer', 'mobile'),
  shot('notifications-mobile', 'mobile/quickbite-mobile-customer-notifications.png', 'Customer notifications · mobile', 'Order-status messages in the Customer notification panel.', 'customer', 'mobile'),
  shot('home-tablet', 'tablet/quickbite-768x1024-home.png', 'Customer home · tablet', 'The public home layout at 768 × 1024.', 'customer', 'tablet'),
  shot('menu-tablet', 'tablet/quickbite-768x1024-food-menu.png', 'Food menu · tablet', 'The food catalog adapts to three columns at 768 × 1024.', 'customer', 'tablet'),
]

export const quickbiteById = Object.fromEntries(quickbiteShots.map((image) => [image.id, image])) as Record<string, QuickBiteShot>

export const quickbiteComparisons = [
  { id: 'home', label: 'Home', shots: ['home-desktop', 'home-tablet', 'home-mobile'] },
  { id: 'menu', label: 'Food menu', shots: ['menu-desktop', 'menu-tablet', 'menu-mobile'] },
  { id: 'cart', label: 'Cart', shots: ['cart-desktop', 'cart-mobile'] },
  { id: 'checkout', label: 'Checkout', shots: ['checkout-desktop', 'checkout-mobile'] },
  { id: 'admin-dashboard', label: 'Admin dashboard', shots: ['admin-dashboard-desktop', 'admin-dashboard-mobile'] },
  { id: 'admin-orders', label: 'Admin orders', shots: ['admin-orders-desktop', 'admin-orders-mobile'] },
  { id: 'delivery-assigned', label: 'Assigned delivery', shots: ['delivery-assigned-desktop', 'delivery-assigned-mobile'] },
  { id: 'delivery-completed', label: 'Completed delivery', shots: ['delivery-completed-desktop', 'delivery-completed-mobile'] },
] as const
