import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';

export const metadata = {
  title: 'MYKAZRI — Islamic Products Store',
  description: 'Jubba, Kurta Pajama, Sadri, Pagdi, Naqab, Wedding items and more. Order easily on WhatsApp.',
  keywords: 'mykazri, kazri, madni takhayyul, islamic wear, pagdi, jubba, kurta pajama, sadri, naqab',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#090a0f',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-dark-950 text-slate-100 antialiased min-h-screen flex flex-col overflow-x-hidden">
        <AuthProvider>
          <CartProvider>
            {children}
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}