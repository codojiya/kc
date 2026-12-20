import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import 'leaflet/dist/leaflet.css';
import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'GoldenHour — Ambulance Routing & Hospital Pre-Alert Demo',
  description:
    'GoldenHour is an interactive Next.js frontend prototype for golden-hour ambulance routing and hospital pre-alert coordination in Mumbai. All data is simulated.',
  icons: {
    icon: '/brand/favicon.svg',
  },
  openGraph: {
    title: 'GoldenHour — Every minute matters.',
    description:
      'Find a hospital that is ready. Help its team prepare before arrival. Interactive Mumbai prototype with simulated patient data.',
    type: 'website',
    images: ['/brand/og-preview.svg'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link
          rel="preload"
          as="image"
          href="/images/hero-mumbai-dawn.webp"
          type="image/webp"
          fetchPriority="high"
        />
      </head>
      <body className="bg-canvas text-ink font-sans antialiased selection:bg-mint/40 selection:text-forest">
        {children}
      </body>
    </html>
  );
}
