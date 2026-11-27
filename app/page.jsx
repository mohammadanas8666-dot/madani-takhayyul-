import HomeClient from '@/components/HomeClient';
import { getHomeData } from '@/lib/getProducts';

// Server-rendered + cached: first visitors get ready-made HTML with products
// (fast on slow phones), refreshed in the background at most once a minute.
export const revalidate = 60;

export default async function HomePage() {
  const data = await getHomeData();
  return (
    <HomeClient
      initialProducts={data.products}
      initialFeatured={data.featured}
      initialTotal={data.total}
      initialFailed={data.failed}
    />
  );
}
