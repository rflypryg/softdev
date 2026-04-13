import './globals.css';
import { Suspense } from 'react';
import NavigationProgress from './components/NavigationProgress';

export const metadata = {
  title: 'Control Tower - UMKM Stock Management',
  description: 'Smart Inventory & Expiry Control System',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className="antialiased font-sans">
        <Suspense fallback={null}>
          <NavigationProgress />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
