// Single place for the owner's WhatsApp number + message building.
// Number comes from env (NEXT_PUBLIC_WHATSAPP_NUMBER) with the old hard-coded
// number as fallback. Only digits are kept (wa.me breaks on spaces / "+").
export const WHATSAPP_NUMBER = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '917091268813').replace(/\D/g, '');

const clean = (v, max = 120) => String(v ?? '').replace(/[\r\n]+/g, ' ').slice(0, max);

export function buildProductMessage(product, quantity = 1, origin = '') {
  const qty = Math.max(1, Number(quantity) || 1);
  const lines = [
    'Assalamu Alaikum, mujhe ye product chahiye:',
    '',
    `*${clean(product.name)}*`,
    `Price: ₹${product.price} x ${qty} = ₹${product.price * qty}`,
  ];
  if (product.category) lines.push(`Category: ${clean(product.category, 40)}`);
  if (product.size) lines.push(`Size: ${clean(product.size, 40)}`);
  if (product.color) lines.push(`Color: ${clean(product.color, 40)}`);
  lines.push('', `Link: ${origin}/product/${product._id}`);
  return lines.join('\n');
}

export function buildCartMessage(cart, total, origin = '') {
  const items = cart
    .map(
      (i) =>
        `• ${clean(i.name)} x ${i.quantity} — ₹${i.price * i.quantity}\n  ${origin}/product/${i._id}`
    )
    .join('\n\n');
  return `Assalamu Alaikum, mujhe ye products chahiye:\n\n${items}\n\nTotal: ₹${total}`;
}

// Call this directly inside a click handler (no await before it) so mobile
// browsers don't block the window as a popup.
export function openWhatsApp(text) {
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}
