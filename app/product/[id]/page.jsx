import ProductDetailClient from '@/components/ProductDetailClient';
import { getProductById } from '@/lib/getProducts';

// Cached for a minute; product data is fetched on the server so the page and
// WhatsApp/social link previews (title, price, image) work without JavaScript.
export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) return { title: 'Product not found | MYKAZRI' };

  const title = `${product.name} — ₹${product.price} | MYKAZRI`;
  const description =
    (product.description || '').replace(/\s+/g, ' ').slice(0, 150) ||
    `${product.name} (${product.category}) — ₹${product.price}. Order on WhatsApp from MYKAZRI.`;
  const image = product.images?.find((u) => typeof u === 'string' && u.startsWith('http'));

  return {
    title,
    description,
    openGraph: { title, description, type: 'website', ...(image && { images: [{ url: image }] }) },
    twitter: { card: image ? 'summary_large_image' : 'summary', title, description, ...(image && { images: [image] }) },
  };
}

export default async function ProductPage({ params }) {
  const { id } = await params;
  const product = await getProductById(id);
  return <ProductDetailClient id={id} initialProduct={product} />;
}
