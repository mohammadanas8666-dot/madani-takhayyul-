// Website-side checkout (cart -> /checkout -> orders/Razorpay) is OFF by default.
// Orders now happen on WhatsApp. Set NEXT_PUBLIC_ENABLE_CHECKOUT=true to bring it back.
export const CHECKOUT_ENABLED = process.env.NEXT_PUBLIC_ENABLE_CHECKOUT === 'true';
