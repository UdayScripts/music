
import type { Metadata } from 'next';
import './globals.css';
import { MusicProvider } from '@/context/MusicContext';
import { PlayerBar } from '@/components/AudioPlayer/PlayerBar';

export const metadata: Metadata = {
  title: 'MelodyWave - Immersive Music Experience',
  description: 'Discover and play your favorite music with AI-powered suggestions.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased selection:bg-accent/30">
        <MusicProvider>
          <div className="flex flex-col min-h-screen">
            <div className="flex-1">
              {children}
            </div>
            <PlayerBar />
          </div>
        </MusicProvider>
      </body>
    </html>
  );
}
