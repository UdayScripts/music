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
      <body className="font-sans antialiased selection:bg-primary/20">
        {/* Animated Background Particles */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
          <div className="particle w-[500px] h-[500px] bg-primary/30 top-[-10%] left-[-10%]" />
          <div className="particle w-[400px] h-[400px] bg-accent/30 bottom-[5%] right-[-5%] animation-delay-2000" />
          <div className="particle w-[350px] h-[350px] bg-pink-400/30 top-[30%] left-[15%] animation-delay-4000" />
          <div className="particle w-[300px] h-[300px] bg-blue-400/20 top-[60%] right-[10%] animation-delay-2000" />
        </div>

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