import { cache } from 'react';
import mongoose from 'mongoose';
import connectToDatabase from '@/lib/db';
import Product from '@/models/Product';

// Mongo docs -> plain JSON (ObjectId/Date safe to pass to client components)
const plain = (v) => JSON.parse(JSON.stringify(v));

export const HOME_PAGE_SIZE = 12;

// Used by the home page (server-rendered + cached, see revalidate in app/page.jsx)
export async function getHomeData() {
  try {
    await connectToDatabase();
    const [products, total, featured] = await Promise.all([
      Product.find({}).sort({ createdAt: -1 }).limit(HOME_PAGE_SIZE).lean(),
      Product.countDocuments({}),
      Product.find({ isFeaturedInSlider: true }).sort({ createdAt: -1 }).limit(10).lean(),
    ]);
    return plain({ products, total, featured, failed: false });
  } catch (err) {
    console.error('getHomeData failed:', err);
    // Client falls back to fetching from /api/products
    return { products: [], total: 0, featured: [], failed: true };
  }
}

// cache() => metadata + page share one DB hit per request
export const getProductById = cache(async (id) => {
  if (!mongoose.isValidObjectId(id)) return null;
  try {
    await connectToDatabase();
    const product = await Product.findById(id).lean();
    return product ? plain(product) : null;
  } catch (err) {
    console.error('getProductById failed:', err);
    return null;
  }
});
