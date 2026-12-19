import './globals.css';
import type { Metadata, Viewport } from 'next';
import { SITE_URL } from '@/lib/site';
import Analytics from '@/components/Analytics';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: 'Save the date',
  openGraph: {
    type: 'website',
    siteName: 'Andrea & Steven',
    images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'Sobre verde con sello dorado · Save the date Andrea & Steven' }],
  },
  appleWebApp: { title: 'A & S', statusBarStyle: 'default' },
  formatDetection: { telephone: false },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#ECE7DE', viewportFit: 'cover' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300&family=Pinyon+Script&family=Great+Vibes&family=Inter:wght@400;500&display=swap"
        />
      </head>
      <body>{children}<Analytics /></body>
    </html>
  );
}
