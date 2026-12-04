"use client";

import { motion } from 'framer-motion';
import { ArrowRight, Shield, Globe, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import dynamic from 'next/dynamic';
import { Suspense } from 'react';

const AnalyzerSection = dynamic(
  () => import('@/components/AnalyzerSection').then(m => ({ default: m.AnalyzerSection })),
  { 
    loading: () => (
      <div className="min-h-[50vh] flex items-center justify-center border-t border-neutral-900">
        <div className="text-neutral-500 text-xs uppercase tracking-widest animate-pulse">
          Initializing Analysis Engine...
        </div>
      </div>
    ),
    ssr: false
  }
);

export default function AnalyzerPage() {
  return (
    <main className="flex flex-col min-h-screen">
      {/* HERO SECTION - Identica alla homepage */}
      <section className="relative min-h-screen flex flex-col justify-center px-8 max-w-7xl mx-auto w-full">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-neutral-900/30 via-black to-black -z-10" />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-8"
        >
          <div className="flex items-center gap-4">
            <svg viewBox="0 0 40 40" className="w-12 h-12 fill-white">
              <path d="M20 4 L34 36 H26 L20 22 L14 36 H6 Z" />
              <rect x="17" y="24" width="6" height="4" className="fill-black" />
            </svg>
            <div className="uppercase-tracking text-neutral-500 border-l-2 border-white pl-4">Deterministic Regulatory Intelligence</div>
          </div>

          <h1 className="text-6xl md:text-8xl lg:text-9xl font-bold tracking-tighter leading-[0.9] text-condensed">
            COMPLIANCE<br />
            <span className="text-neutral-600">ENGINEERED.</span>
          </h1>

          <p className="text-lg md:text-xl text-neutral-400 max-w-2xl leading-relaxed font-light">
            Rule-based compliance analysis. Zero hallucinations. 100% reproducible.
            Multi-jurisdiction coverage: EU GDPR, UK GDPR, Swiss FADP, US CCPA.
          </p>

          <div className="flex flex-wrap gap-4 pt-8">
            <a href="#terminal">
              <Button variant="outline" className="h-14 px-10 rounded-none border-white/30 text-white hover:bg-white hover:text-black hover:border-white transition-all duration-300 uppercase tracking-widest text-xs font-bold bg-transparent">
                Initialize Scan
              </Button>
            </a>
            <a href="/dashboard">
              <Button variant="ghost" className="h-14 px-10 rounded-none text-neutral-400 hover:text-white hover:bg-white/5 transition-all duration-300 uppercase tracking-widest text-xs font-bold flex items-center gap-3 border border-transparent hover:border-white/10">
                View Audit Trail <ArrowRight size={14} />
              </Button>
            </a>
          </div>
        </motion.div>
      </section>

      {/* STATS GRID */}
      <section className="py-24 px-8 border-t border-neutral-900 bg-black">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-px bg-neutral-900 border border-neutral-900">
          {[
            { icon: Shield, label: "ENGINE TYPE", value: "DETERMINISTIC / RULE-BASED" },
            { icon: Globe, label: "JURISDICTIONS", value: "EU / UK / CH / US / DE / FR / JP" },
            { icon: Zap, label: "LATENCY", value: "< 50MS LOCAL EXECUTION" },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="bg-black p-10 flex flex-col gap-4 group hover:bg-neutral-950 transition-colors duration-500"
            >
              <stat.icon size={20} className="text-neutral-600 group-hover:text-white transition-colors" />
              <div className="uppercase-tracking text-neutral-500">{stat.label}</div>
              <div className="text-xl font-bold tracking-tight text-white">{stat.value}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ANALYZER TERMINAL */}
      <section id="terminal" className="scroll-mt-24">
        <Suspense fallback={<div className="min-h-[50vh] flex items-center justify-center text-neutral-500">Loading...</div>}>
          <AnalyzerSection />
        </Suspense>
      </section>
    </main>
  );
}
