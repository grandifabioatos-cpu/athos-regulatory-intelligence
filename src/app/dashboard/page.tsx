"use client";

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, Clock, FileText, Lock, Trash2, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LocalAuditVault } from '@/lib/local-vault';
import { analyzeDocument } from '@/lib/compliance-engine';

interface HistoryEntry {
  score: number;
  violations: any[];
  passedRules?: string[];
  date: string;
  textPreview: string;
  hash?: string;
  jurisdiction?: string;
}

export default function DashboardPage() {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    loadVault();
  }, []);

  const loadVault = async () => {
    try {
      const data = await LocalAuditVault.load();
      setHistory(data);
      
      // Se il vault è vuoto dopo il caricamento, crea un'entry di benvenuto
      if (data.length === 0 && !seeding) {
        await seedWelcomeEntry();
      }
    } catch (err) {
      console.error('Vault load failed, resetting:', err);
      await LocalAuditVault.clear();
      setHistory([]);
      await seedWelcomeEntry();
    } finally {
      setLoading(false);
    }
  };

  const seedWelcomeEntry = async () => {
    setSeeding(true);
    try {
      const welcomeText = 'ATHOS Regulatory Intelligence System initialized. This is a deterministic compliance analysis engine operating with AES-256-GCM encrypted local storage. All processing occurs client-side with zero external data transmission.';
      const analysis = analyzeDocument(welcomeText, 'ALL');
      const hash = crypto.randomUUID();
      
      const entry: HistoryEntry = {
        ...analysis,
        date: new Date().toISOString(),
        textPreview: welcomeText.substring(0, 80) + '...',
        hash,
        jurisdiction: 'ALL'
      };
      
      await LocalAuditVault.save([entry]);
      setHistory([entry]);
    } catch (err) {
      console.error('Seed failed:', err);
    } finally {
      setSeeding(false);
    }
  };

  const handleClear = async () => {
    if (confirm('Eliminare permanentemente tutto lo storico cifrato?')) {
      await LocalAuditVault.clear();
      setHistory([]);
      await seedWelcomeEntry();
    }
  };

  return (
    <div className="min-h-screen py-24 px-8">
      <div className="max-w-7xl mx-auto space-y-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-5xl font-bold tracking-tighter">AUDIT TRAIL</h1>
            {history.length > 0 && (
              <Button
                onClick={handleClear}
                variant="outline"
                className="border-red-900/50 text-red-500 hover:bg-red-950/30 h-10 px-4 rounded-none uppercase tracking-widest text-xs"
              >
                <Trash2 size={12} className="mr-2" />
                Clear Vault
              </Button>
            )}
          </div>
          <div className="flex items-center gap-4 text-neutral-400">
            <p>Encrypted compliance history. AES-256-GCM. Zero cloud storage.</p>
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-emerald-500">
              <Lock size={10} />
              VAULT ACTIVE
            </div>
          </div>
        </motion.div>

        {loading || seeding ? (
          <div className="border border-neutral-800 p-12 bg-neutral-950 text-center">
            <Zap size={24} className="text-emerald-500 mx-auto mb-4 animate-pulse" />
            <div className="text-neutral-500 uppercase tracking-widest text-xs">
              {seeding ? 'Initializing secure vault...' : 'Decrypting audit trail...'}
            </div>
          </div>
        ) : history.length === 0 ? (
          <div className="border border-neutral-800 p-12 bg-neutral-950 text-center">
            <FileText className="h-12 w-12 text-neutral-700 mx-auto mb-4" />
            <div className="text-neutral-500 uppercase tracking-widest">No encrypted records</div>
          </div>
        ) : (
          <div className="space-y-4">
            {history.map((entry, i) => {
              const safeHash = entry.hash || 'no-hash';
              const safeJurisdiction = entry.jurisdiction || 'EU';
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="border border-neutral-800 p-6 bg-neutral-950 flex items-center justify-between group hover:bg-neutral-900 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className={`h-10 w-10 rounded-none flex items-center justify-center border ${
                      entry.score >= 70 ? 'border-emerald-500/30 text-emerald-500' :
                      entry.score >= 40 ? 'border-amber-500/30 text-amber-500' :
                      'border-red-500/30 text-red-500'
                    }`}>
                      <Shield size={20} />
                    </div>
                    <div>
                      <div className="text-sm text-white font-mono truncate max-w-md">
                        {entry.textPreview || 'No preview available'}
                      </div>
                      <div className="text-xs text-neutral-500 mt-1 flex items-center gap-2">
                        <Clock size={12} />
                        {entry.date ? new Date(entry.date).toLocaleString() : 'Unknown date'}
                        <span className="text-neutral-700">·</span>
                        <span className="font-mono text-[10px]">{safeHash.slice(0, 8)}...</span>
                        <span className="text-neutral-700">·</span>
                        <span>{safeJurisdiction}</span>
                        <span className="text-neutral-700">·</span>
                        {entry.violations?.length || 0} violations
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className={`text-2xl font-bold tabular-nums ${
                      entry.score >= 70 ? 'text-emerald-500' :
                      entry.score >= 40 ? 'text-amber-500' : 'text-red-500'
                    }`}>
                      {entry.score || 0}
                    </div>
                    <Lock size={12} className="text-neutral-700" />
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
