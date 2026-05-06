import type { Metadata, Viewport } from 'next';
import './globals.css';
import { MusicProvider } from '@/context/MusicContext';
import { PlayerBar } from '@/components/AudioPlayer/PlayerBar';

export const metadata: Metadata = {
  title: 'MelodyWave',
  description: 'Pure Music Experience',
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
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body className="font-sans antialiased">
        <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
          <div className="particle w-[600px] h-[600px] bg-primary/10 top-[-10%] left-[-5%]" />
          <div className="particle w-[500px] h-[500px] bg-accent/10 bottom-[0%] right-[-5%]" />
        </div>

        <MusicProvider>
          <div className="flex flex-col min-h-[100dvh]">
            <main className="flex-1 pb-32">
              {children}
            </main>
            <PlayerBar />
          </div>
        </MusicProvider>
      </body>
    </html>
  );
}
