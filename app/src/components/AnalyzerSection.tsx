"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PDFDownloadLink } from '@react-pdf/renderer';
import { ArrowRight, Shield, Globe, Zap, AlertTriangle, CheckCircle2, FileDown, ChevronDown, Copy, Check, Flag, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { analyzeDocument, RULES, getRulesByJurisdiction } from '@/lib/compliance-engine';
import { ComplianceReport, PDFData } from '@/lib/pdf-generator';
import { getRemediation } from '@/lib/clause-library';
import { LocalAuditVault } from '@/lib/local-vault';

const JURISDICTIONS = [
  { code: 'EU', label: 'EU', flag: '🇪🇺' },
  { code: 'UK', label: 'UK', flag: '🇬🇧' },
  { code: 'CH', label: 'CH', flag: '🇨🇭' },
  { code: 'US', label: 'US', flag: '🇺🇸' },
  { code: 'DE', label: 'DE', flag: '🇩🇪' },
  { code: 'FR', label: 'FR', flag: '🇫🇷' },
  { code: 'JP', label: 'JP', flag: '🇯🇵' },
  { code: 'ALL', label: 'ALL', flag: '🌍' }
] as const;

type Jurisdiction = 'EU' | 'UK' | 'CH' | 'US' | 'DE' | 'FR' | 'JP' | 'ALL';

function ViolationItem({ violation }: { violation: any }) {
  const [showFix, setShowFix] = useState(false);
  const [copied, setCopied] = useState(false);
  const remediation = getRemediation(violation.ruleId);

  const handleCopy = () => {
    if (remediation) {
      navigator.clipboard.writeText(remediation.legalText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="p-6 hover:bg-white/[0.02] transition-colors border-b border-neutral-900 last:border-b-0">
      <div className="flex gap-4 mb-4">
        <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${violation.severity === 'high' ? 'bg-red-500' : violation.severity === 'medium' ? 'bg-amber-500' : 'bg-blue-500'}`} />
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2">
            <div className="text-sm text-white font-bold">{violation.name}</div>
            <Badge variant="outline" className="text-[9px] h-4 px-1.5 border-neutral-700 text-neutral-500">
              {JURISDICTIONS.find(j => j.code === violation.jurisdiction)?.flag} {violation.jurisdiction}
            </Badge>
          </div>
          <div className="text-xs text-neutral-500 font-mono uppercase">
            {violation.regulation} :: {violation.article} :: SEVERITY: {violation.severity}
          </div>
          {violation.snippet && violation.snippet !== `Riferimento a "${violation.name}" non trovato nel documento` && (
            <div className="mt-3 text-xs text-neutral-400 font-mono bg-black/50 p-3 border-l-2 border-neutral-800">
              "{violation.snippet}"
            </div>
          )}
        </div>
      </div>

      {remediation && (
        <div className="ml-6">
          <button
            onClick={() => setShowFix(!showFix)}
            className="text-xs uppercase tracking-widest text-emerald-500 hover:text-emerald-400 flex items-center gap-2 transition-colors"
          >
            {showFix ? 'Hide Legal Fix' : 'Generate Legal Fix'}
            <ChevronDown size={12} className={`transition-transform duration-300 ${showFix ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence>
            {showFix && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden"
              >
                <div className="mt-4 p-4 bg-emerald-950/10 border border-emerald-900/30">
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-[10px] uppercase tracking-widest text-emerald-600">
                      Recommended Clause ({remediation.title})
                    </div>
                    <button
                      onClick={handleCopy}
                      className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-neutral-400 hover:text-emerald-400 transition-colors"
                    >
                      {copied ? <Check size={10} className="text-emerald-500" /> : <Copy size={10} />}
                      {copied ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <div className="text-sm text-emerald-100 font-serif leading-relaxed mb-3 select-all cursor-text">
                    {remediation.legalText}
                  </div>
                  <div className="text-[10px] text-emerald-700/70 italic border-t border-emerald-900/30 pt-2">
                    Note: {remediation.note}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

export function AnalyzerSection() {
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');
  const [docHash, setDocHash] = useState('');
  const [jurisdiction, setJurisdiction] = useState<Jurisdiction>('EU');
  const [vaultStatus, setVaultStatus] = useState<'ready' | 'locked' | 'error'>('ready');

  useEffect(() => {
    LocalAuditVault.load().then(data => {
      if (data.length > 0) setVaultStatus('ready');
    }).catch(() => setVaultStatus('error'));
  }, []);

  const handleAnalyze = async () => {
    const text = (document.querySelector('textarea') as HTMLTextAreaElement)?.value;

    if (!text || text.length < 50) {
      setError('Inserisci almeno 50 caratteri per avviare l\'analisi.');
      return;
    }

    setAnalyzing(true);
    setError('');
    setResult(null);

    setTimeout(async () => {
      try {
        const analysis = analyzeDocument(text, jurisdiction);
        setResult(analysis);
        const hash = crypto.randomUUID();
        setDocHash(hash);

        const history = await LocalAuditVault.load();
        history.unshift({
          ...analysis,
          date: new Date().toISOString(),
          textPreview: text.substring(0, 80) + '...',
          hash: hash
        });
        await LocalAuditVault.save(history.slice(0, 50));
        setVaultStatus('ready');
      } catch (err) {
        setError("Errore interno durante l'elaborazione.");
        setVaultStatus('error');
      } finally {
        setAnalyzing(false);
      }
    }, 800);
  };

  const pdfData: PDFData | null = result ? {
    date: new Date().toISOString(),
    score: result.score,
    violations: result.violations,
    passedRules: result.passedRules,
    documentHash: docHash,
    textPreview: (document.querySelector('textarea') as HTMLTextAreaElement)?.value?.substring(0, 200) || ''
  } : null;

  const activeRules = getRulesByJurisdiction(jurisdiction);

  return (
    <section id="analyzer" className="py-32 px-8 max-w-4xl mx-auto w-full scroll-mt-24">
      <div className="flex items-center gap-4 mb-8">
        <div className="h-px flex-1 bg-neutral-800"></div>
        <div className="uppercase-tracking text-neutral-500">Analysis Terminal v1.0</div>
        <div className="h-px flex-1 bg-neutral-800"></div>
      </div>

      <div className="mb-6 flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-2 flex-wrap">
          <Flag size={14} className="text-neutral-500" />
          <span className="text-[10px] uppercase tracking-widest text-neutral-500 mr-2">Jurisdiction:</span>
          {JURISDICTIONS.map((j) => (
            <button
              key={j.code}
              onClick={() => setJurisdiction(j.code as Jurisdiction)}
              className={`px-3 py-1.5 text-[10px] uppercase tracking-widest font-bold transition-all duration-200 border flex items-center gap-1.5 ${
                jurisdiction === j.code
                  ? 'bg-white text-black border-white'
                  : 'bg-transparent text-neutral-500 border-neutral-800 hover:border-neutral-600 hover:text-neutral-300'
              }`}
            >
              <span className="text-sm">{j.flag}</span>
              {j.label}
            </button>
          ))}
        </div>
        
        <div className={`flex items-center gap-1.5 text-[10px] uppercase tracking-widest ${
          vaultStatus === 'ready' ? 'text-emerald-500' : vaultStatus === 'locked' ? 'text-amber-500' : 'text-red-500'
        }`}>
          <Lock size={10} />
          VAULT: {vaultStatus.toUpperCase()}
        </div>
      </div>

      <div className="border border-neutral-800 p-1 bg-black relative group focus-within:border-white/30 transition-colors">
        <Textarea
          placeholder="INCOLLA policy, contratto o procedura aziendale qui... (minimo 50 caratteri)"
          className="min-h-[200px] bg-transparent border-none text-base text-white placeholder:text-neutral-700 focus-visible:ring-0 rounded-none font-mono resize-none p-4"
          disabled={analyzing}
        />
        <div className="absolute right-3 top-3 flex items-center gap-2">
          {analyzing && (
            <Badge variant="outline" className="border-neutral-700 text-neutral-400 bg-black/80 backdrop-blur">
              <span className="w-2 h-2 rounded-full bg-yellow-500 mr-2 animate-pulse"></span>
              PROCESSING
            </Badge>
          )}
          <Button
            onClick={handleAnalyze}
            disabled={analyzing}
            className="h-10 px-6 rounded-none bg-white text-black hover:bg-neutral-200 uppercase tracking-widest text-xs font-bold shadow-[0_0_15px_rgba(255,255,255,0.1)]"
          >
            EXECUTE
          </Button>
        </div>
      </div>

      {error && (
        <Alert className="mt-6 bg-red-950/10 border-red-900/30 text-red-400">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {result && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-12 space-y-8"
        >
          <div className="border border-neutral-800 p-8 bg-neutral-950/50 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-6 border-b border-neutral-900 pb-4">
              <div className="flex items-center gap-3">
                <div className="uppercase-tracking text-neutral-500">Compliance Score</div>
                <Badge variant="outline" className="text-[9px] h-4 px-1.5 border-neutral-700 text-neutral-500">
                  {JURISDICTIONS.find(j => j.code === result.jurisdiction)?.flag} {result.jurisdiction}
                </Badge>
              </div>
              <div className={`text-5xl font-bold tabular-nums ${result.score >= 70 ? 'text-emerald-500' : result.score >= 40 ? 'text-amber-500' : 'text-red-500'}`}>
                {result.score}<span className="text-2xl text-neutral-600">/100</span>
              </div>
            </div>
            <div className="text-sm text-neutral-400 font-mono">
              ANALYSIS BASED ON {activeRules.length} DETERMINISTIC RULES. ZERO PROBABILITY.
            </div>
          </div>

          {result.violations?.length > 0 && (
            <div className="border border-neutral-800 bg-neutral-950/30">
              <div className="p-6 border-b border-neutral-900 bg-neutral-950/50 flex justify-between items-center">
                <div className="uppercase-tracking text-neutral-500">Detected Violations & Remediations ({result.violations.length})</div>
                <AlertTriangle className="h-4 w-4 text-red-500" />
              </div>
              <div>
                {result.violations.map((v: any, i: number) => (
                  <ViolationItem key={i} violation={v} />
                ))}
              </div>
            </div>
          )}

          {result.passedRules?.length > 0 && (
            <div className="border border-neutral-800 bg-neutral-950/30 p-6">
              <div className="uppercase-tracking text-neutral-500 mb-4 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Passed Checks ({result.passedRules.length})
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {result.passedRules.map((ruleId: string, i: number) => (
                  <div key={i} className="flex items-center gap-3 text-sm text-neutral-400 bg-black/30 p-3 border border-neutral-900">
                    <CheckCircle2 className="h-3 w-3 text-emerald-500/50" />
                    {RULES.find(r => r.id === ruleId)?.name || ruleId}
                  </div>
                ))}
              </div>
            </div>
          )}

          {pdfData && (
            <div className="border border-neutral-800 p-6 bg-neutral-950/50 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <FileDown className="h-5 w-5 text-neutral-400" />
                <div>
                  <div className="text-sm text-white font-bold">Export Legal Report</div>
                  <div className="text-xs text-neutral-500">PDF with hash, timestamp and full analysis</div>
                </div>
              </div>
              <PDFDownloadLink
                document={<ComplianceReport data={pdfData} />}
                fileName={`ATHOS_Report_${new Date().toISOString().slice(0,10)}.pdf`}
                className="no-underline"
              >
                {({ loading }) => (
                  <Button
                    variant="outline"
                    disabled={loading}
                    className="border-neutral-700 text-neutral-300 hover:text-black hover:bg-white hover:border-white h-10 px-6 rounded-none uppercase tracking-widest text-xs font-bold"
                  >
                    {loading ? 'GENERATING...' : 'DOWNLOAD PDF'}
                  </Button>
                )}
              </PDFDownloadLink>
            </div>
          )}
        </motion.div>
      )}

      <div className="mt-12 flex justify-between text-[10px] uppercase tracking-widest text-neutral-700 font-mono border-t border-neutral-900 pt-4">
        <span>STATUS: {analyzing ? 'PROCESSING...' : 'READY FOR INPUT'}</span>
        <span>VAULT: AES-256-GCM ENCRYPTED</span>
      </div>
    </section>
  );
}
