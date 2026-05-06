import type { Metadata, Viewport } from 'next';
import './globals.css';
import { MusicProvider } from '@/context/MusicContext';
import { PlayerBar } from '@/components/AudioPlayer/PlayerBar';

export const metadata: Metadata = {
  title: 'MelodyWave - Music Explorer',
  description: 'Search, play, and download your favorite tracks.',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'MelodyWave',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#ffffff',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-sans antialiased selection:bg-primary/20 bg-background">
        <MusicProvider>
          <div className="flex flex-col min-h-[100dvh]">
            <main className="flex-1 pb-24">
              {children}
            </main>
            <PlayerBar />
          </div>
        </MusicProvider>
      </body>
    </html>
  );
}