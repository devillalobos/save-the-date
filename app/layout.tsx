import './globals.css';
import type { Metadata, Viewport } from 'next';

export const metadata: Metadata = {
  title: 'Save the date · Andrea & Steven',
  description: 'Andrea & Steven tienen algo que contarte. 1 de mayo de 2027 · Grecia, Alajuela.',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#ECE7DE' };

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
      <body>{children}</body>
    </html>
  );
}
