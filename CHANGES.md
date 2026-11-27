# MYKAZRI – final update (WhatsApp ordering)

## Customer flow
- Product card: **Add to Cart** and **WhatsApp** both open the same popup
  (image, name, price, category, fabric/size/color, qty) with the two buttons at the bottom.
  - Add to Cart -> saved in cart (localStorage).
  - WhatsApp -> opens WhatsApp with product name, price, qty and product link.
- Cart page: **Order on WhatsApp** sends all items in one message.
- Product page: Buy Now replaced by a WhatsApp button.
- No customer data is collected on the website. Owner asks name/address on WhatsApp.

## Env vars (Vercel -> Settings -> Environment Variables)
- `NEXT_PUBLIC_WHATSAPP_NUMBER` = 917091268813 (optional; same number is the default)
- `NEXT_PUBLIC_ENABLE_CHECKOUT` = false (default). `true` brings back old checkout/Razorpay/orders.

## Admin
- Product form has a new optional **Badge** (Bestseller / Trending / Premium / New Arrival).
- New categories: Kurta Pajama, Sadri (old categories untouched, no data migration).

## Speed
- Home page is server-rendered + cached 60s (products are already in the first HTML).
- Featured slider data no longer re-fetched on every category change; search is debounced.
- Product page is server-rendered (WhatsApp/social link preview shows name, price, image).
- Modal loads only when opened; first images prioritised; AVIF/WebP images.

## Security
- Order creation + Razorpay routes closed unless checkout flag is on
  (before: anyone could POST a fake "Paid" order; `isMock` could skip payment signature check).
- `/api/orders?userId=` now requires that same logged-in user (or admin).
- Search input regex-escaped; `limit` capped at 50; ObjectId validated; public routes no longer leak `error.message`.
- Rate limit on product list; security headers (nosniff, frame deny, HSTS, referrer, permissions, CSP basics).
