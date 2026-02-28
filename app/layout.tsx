import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Que Se Juega',
  description: '¡Votá con tus amigos el próximo juego de Steam para jugar!',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="bg-background text-foreground min-h-screen relative overflow-x-hidden font-sans">
        {/* Subtle Noise Texture Overlay */}
        <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.03] contrast-150 brightness-150" 
             style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }}>
        </div>

        {/* Global Background Glow */}
        <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none"></div>

        <main className="relative z-10">
          {children}
        </main>
      </body>
    </html>
  );
}