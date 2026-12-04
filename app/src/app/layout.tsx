import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import "./globals.css";
import { SystemStatusBar } from "@/components/SystemStatusBar";

export const metadata: Metadata = {
  title: "ATHOS | Regulatory Intelligence",
  description: "Deterministic compliance analysis engine.",
};

const isDev = process.env.NODE_ENV === "development";

const csp = [
  "default-src 'self'",
  isDev ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'" : "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  "img-src 'self' data:",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'"
].join("; ");

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={GeistSans.variable}>
      <head>
        <meta httpEquiv="Content-Security-Policy" content={csp} />
        <meta httpEquiv="X-Content-Type-Options" content="nosniff" />
        <meta httpEquiv="X-Frame-Options" content="DENY" />
        <meta httpEquiv="Referrer-Policy" content="strict-origin-when-cross-origin" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body className="bg-black text-white min-h-screen flex flex-col selection:bg-white/20">
        
        {/* NAVBAR PRINCIPALE */}
        <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 h-16 mix-blend-difference bg-black/80 backdrop-blur-md border-b border-white/5">
          <div className="flex items-center gap-3 group cursor-pointer">
            {/* LOGO A STILE X - GEOMETRICO */}
            <div className="relative w-8 h-8 flex items-center justify-center">
              <svg viewBox="0 0 40 40" className="w-full h-full fill-white transition-transform duration-500 group-hover:scale-110">
                <path d="M20 4 L34 36 H26 L20 22 L14 36 H6 Z" />
                <rect x="17" y="24" width="6" height="4" className="fill-black" />
              </svg>
            </div>
            <span className="text-xl font-bold tracking-tighter uppercase">ATHOS</span>
          </div>
          
          <div className="hidden md:flex gap-8 text-[10px] uppercase tracking-[0.2em] font-medium opacity-60 hover:opacity-100 transition-opacity">
            <a href="/analyzer" className="hover:text-white">Analyzer</a>
            <a href="/dashboard" className="hover:text-white">Audit Trail</a><a href="/diagnostics" className="hover:text-white">Diagnostics</a>
          </div>
        </nav>

        {/* SYSTEM STATUS BAR */}
        <SystemStatusBar />

        {/* CONTENUTO CON PADDING CORRETTO PER LE DUE BARRE */}
        <div className="pt-[104px]">
          {children}
        </div>

        <footer className="mt-auto py-12 px-8 border-t border-neutral-900 text-neutral-600 text-[10px] uppercase tracking-[0.2em]">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
            <span>ATHOS SYSTEMS</span>
            <a href="/privacy" className="hover:text-white transition-colors">Privacy & Terms</a>
          </div>
        </footer>
      </body>
    </html>
  );
}



