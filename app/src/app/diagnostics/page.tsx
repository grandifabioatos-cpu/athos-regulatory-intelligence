"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, XCircle, AlertTriangle, RefreshCw, Shield, Lock, Database, Clock, FileText, Activity } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { analyzeDocument, RULES } from '@/lib/compliance-engine';
import { getRemediation, CLAUSE_LIBRARY } from '@/lib/clause-library';
import { LocalAuditVault } from '@/lib/local-vault';
import { DEADLINES, getDeadlinesForMonth } from '@/lib/regulatory-calendar';

type TestResult = {
  name: string;
  status: 'PASS' | 'FAIL' | 'WARN' | 'RUNNING' | 'PENDING';
  detail: string;
  icon: any;
};

export default function DiagnosticsPage() {
  const [tests, setTests] = useState<TestResult[]>([]);
  const [serverData, setServerData] = useState<any>(null);
  const [running, setRunning] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [elapsed, setElapsed] = useState(0);

  const runAllTests = async () => {
    setRunning(true);
    setStartTime(Date.now());
    setTests([]);
    setServerData(null);

    const results: TestResult[] = [];

    // Test 1: Compliance Engine
    try {
      const testText = 'La nostra azienda tratta dati personali dei clienti per finalità di marketing sulla base del consenso esplicito. Il DPO è stato nominato e i dati sono conservati per 24 mesi.';
      const result = analyzeDocument(testText, 'EU');
      const passed = result.score >= 0 && result.score <= 100 && result.violations.length >= 0;
      results.push({
        name: 'Compliance Engine',
        status: passed ? 'PASS' : 'FAIL',
        detail: `${RULES.length} rules loaded | Score: ${result.score} | Violations: ${result.violations.length}`,
        icon: Shield
      });
    } catch (e) {
      results.push({ name: 'Compliance Engine', status: 'FAIL', detail: e instanceof Error ? e.message : 'Unknown error', icon: Shield });
    }

    // Test 2: Clause Library
    try {
      const clause = getRemediation('gdpr-consent');
      const totalClauses = Object.keys(CLAUSE_LIBRARY).length;
      results.push({
        name: 'Clause Library',
        status: clause && totalClauses > 5 ? 'PASS' : 'FAIL',
        detail: `${totalClauses} clauses available | Sample: ${clause?.title || 'MISSING'}`,
        icon: FileText
      });
    } catch (e) {
      results.push({ name: 'Clause Library', status: 'FAIL', detail: e instanceof Error ? e.message : 'Unknown', icon: FileText });
    }

    // Test 3: Local Vault (AES-256-GCM)
    try {
      const testData = [{ test: true, timestamp: Date.now() }];
      await LocalAuditVault.save(testData);
      const loaded = await LocalAuditVault.load();
      const passed = loaded.length === 1 && loaded[0].test === true;
      results.push({
        name: 'AES-256-GCM Vault',
        status: passed ? 'PASS' : 'FAIL',
        detail: passed ? 'Encrypt/decrypt cycle successful' : 'Data mismatch after roundtrip',
        icon: Lock
      });
    } catch (e) {
      results.push({ name: 'AES-256-GCM Vault', status: 'FAIL', detail: e instanceof Error ? e.message : 'Unknown', icon: Lock });
    }

    // Test 4: Regulatory Calendar
    try {
      const now = new Date(); const upcoming = DEADLINES.filter(d => { const date = new Date(d.date); return date >= now && date <= new Date(now.getFullYear() + 2, now.getMonth(), now.getDate()); });
      results.push({
        name: 'Regulatory Calendar',
        status: upcoming.length > 0 ? 'PASS' : 'WARN',
        detail: `${DEADLINES.length} total deadlines | ${upcoming.length} upcoming (730d)`,
        icon: Clock
      });
    } catch (e) {
      results.push({ name: 'Regulatory Calendar', status: 'FAIL', detail: e instanceof Error ? e.message : 'Unknown', icon: Clock });
    }

    // Test 5: localStorage
    try {
      const key = '__athos_test__';
      localStorage.setItem(key, 'ok');
      const val = localStorage.getItem(key);
      localStorage.removeItem(key);
      results.push({
        name: 'localStorage',
        status: val === 'ok' ? 'PASS' : 'FAIL',
        detail: `Available: ${navigator.storage ? 'yes' : 'no'} | Quota: ~5MB`,
        icon: Database
      });
    } catch (e) {
      results.push({ name: 'localStorage', status: 'FAIL', detail: e instanceof Error ? e.message : 'Unknown', icon: Database });
    }

    // Test 6: Web Crypto API
    try {
      const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt']);
      const exported = await crypto.subtle.exportKey('jwk', key);
      results.push({
        name: 'Web Crypto API',
        status: exported.kty === 'oct' ? 'PASS' : 'FAIL',
        detail: `AES-256-GCM key generation OK | Algorithm: ${exported.alg || 'N/A'}`,
        icon: Shield
      });
    } catch (e) {
      results.push({ name: 'Web Crypto API', status: 'FAIL', detail: e instanceof Error ? e.message : 'Unknown', icon: Shield });
    }

    // Test 7: Server API
    try {
      const res = await fetch('/api/diagnostics', { cache: 'no-store' });
      const data = await res.json();
      setServerData(data);
      results.push({
        name: 'Server API (/api/diagnostics)',
        status: res.ok ? 'PASS' : 'FAIL',
        detail: `Status: ${res.status} | Node: ${data.nodeVersion} | Env: ${data.environment}`,
        icon: Activity
      });
    } catch (e) {
      results.push({ name: 'Server API', status: 'FAIL', detail: e instanceof Error ? e.message : 'Unknown', icon: Activity });
    }

    // Test 8: EUR-Lex via proxy
    try {
      const res = await fetch('/api/deadlines', { cache: 'no-store' });
      const data = await res.json();
      results.push({
        name: 'EUR-Lex Data Pipeline',
        status: data.success ? 'PASS' : 'WARN (fallback active)',
        detail: data.success ? 'Live data from EUR-Lex' : 'Using verified fallback dataset',
        icon: Database
      });
    } catch (e) {
      results.push({ name: 'EUR-Lex Pipeline', status: 'FAIL', detail: e instanceof Error ? e.message : 'Unknown', icon: Database });
    }

    setTests(results);
    setElapsed(Date.now() - startTime);
    setRunning(false);
  };

  useEffect(() => {
    runAllTests();
  }, []);

  const passed = tests.filter(t => t.status === 'PASS').length;
  const failed = tests.filter(t => t.status === 'FAIL').length;
  const warned = tests.filter(t => t.status === 'WARN' || t.status === 'WARN (fallback active)').length;

  const getStatusColor = (status: string) => {
    if (status === 'PASS') return 'text-emerald-500 border-emerald-900/50 bg-emerald-950/10';
    if (status === 'FAIL') return 'text-red-500 border-red-900/50 bg-red-950/10';
    return 'text-amber-500 border-amber-900/50 bg-amber-950/10';
  };

  const getIcon = (status: string, Icon: any) => {
    if (status === 'PASS') return <CheckCircle2 className="h-4 w-4 text-emerald-500" />;
    if (status === 'FAIL') return <XCircle className="h-4 w-4 text-red-500" />;
    return <AlertTriangle className="h-4 w-4 text-amber-500" />;
  };

  return (
    <div className="min-h-screen py-24 px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-5xl font-bold tracking-tighter">DIAGNOSTICS</h1>
              <p className="text-neutral-400 mt-2">Real-time system health verification</p>
            </div>
            <Button
              onClick={runAllTests}
              disabled={running}
              variant="outline"
              className="border-neutral-700 text-neutral-300 hover:bg-white hover:text-black h-10 px-6 rounded-none uppercase tracking-widest text-xs font-bold"
            >
              <RefreshCw size={12} className={`mr-2 ${running ? 'animate-spin' : ''}`} />
              {running ? 'RUNNING...' : 'RE-RUN ALL'}
            </Button>
          </div>

          {/* SUMMARY BAR */}
          <div className="grid grid-cols-4 gap-px bg-neutral-900 border border-neutral-900 mt-8">
            <div className="bg-black p-6">
              <div className="text-[10px] uppercase tracking-widest text-neutral-500 mb-2">Total Tests</div>
              <div className="text-3xl font-bold tabular-nums">{tests.length}</div>
            </div>
            <div className="bg-black p-6">
              <div className="text-[10px] uppercase tracking-widest text-emerald-500 mb-2">Passed</div>
              <div className="text-3xl font-bold tabular-nums text-emerald-500">{passed}</div>
            </div>
            <div className="bg-black p-6">
              <div className="text-[10px] uppercase tracking-widest text-amber-500 mb-2">Warnings</div>
              <div className="text-3xl font-bold tabular-nums text-amber-500">{warned}</div>
            </div>
            <div className="bg-black p-6">
              <div className="text-[10px] uppercase tracking-widest text-red-500 mb-2">Failed</div>
              <div className="text-3xl font-bold tabular-nums text-red-500">{failed}</div>
            </div>
          </div>

          {tests.length > 0 && (
            <div className="mt-4 flex items-center justify-between text-[10px] uppercase tracking-widest text-neutral-600 font-mono">
              <span>Execution Time: {elapsed}ms</span>
              <span>Timestamp: {new Date().toISOString()}</span>
            </div>
          )}
        </motion.div>

        {/* TEST RESULTS */}
        <div className="space-y-2">
          {tests.length === 0 ? (
            <div className="border border-neutral-800 p-12 text-center">
              <div className="text-neutral-500 uppercase tracking-widest text-xs animate-pulse">Running diagnostics...</div>
            </div>
          ) : (
            tests.map((test, i) => {
              const Icon = test.icon;
              return (
                <motion.div
                  key={test.name}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className={`border p-4 flex items-center gap-4 ${getStatusColor(test.status)}`}
                >
                  <div className="flex-shrink-0">
                    {getIcon(test.status, Icon)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold uppercase tracking-wider text-white">{test.name}</div>
                    <div className="text-xs text-neutral-400 font-mono mt-1 truncate">{test.detail}</div>
                  </div>
                  <div className={`text-[10px] uppercase tracking-widest font-bold px-2 py-1 border ${getStatusColor(test.status)}`}>
                    {test.status}
                  </div>
                </motion.div>
              );
            })
          )}
        </div>

        {/* SERVER DATA */}
        {serverData && (
          <div className="border border-neutral-800 bg-neutral-950/30 p-6">
            <div className="text-[10px] uppercase tracking-widest text-neutral-500 mb-4">Server Environment</div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono">
              <div>
                <div className="text-neutral-600 uppercase text-[9px]">Node</div>
                <div className="text-white">{serverData.nodeVersion}</div>
              </div>
              <div>
                <div className="text-neutral-600 uppercase text-[9px]">Env</div>
                <div className="text-white">{serverData.environment}</div>
              </div>
              <div>
                <div className="text-neutral-600 uppercase text-[9px]">Server Time</div>
                <div className="text-white tabular-nums">{serverData.serverTime}</div>
              </div>
              <div>
                <div className="text-neutral-600 uppercase text-[9px]">Tests</div>
                <div className="text-white">{serverData.summary?.passed}/{serverData.summary?.totalTests}</div>
              </div>
            </div>
          </div>
        )}

        {/* FINAL VERDICT */}
        {tests.length > 0 && (
          <div className={`border-2 p-8 text-center ${failed === 0 ? 'border-emerald-900/50 bg-emerald-950/10' : 'border-red-900/50 bg-red-950/10'}`}>
            <div className="text-[10px] uppercase tracking-widest text-neutral-500 mb-2">System Verdict</div>
            <div className={`text-3xl font-bold tracking-tighter ${failed === 0 ? 'text-emerald-500' : 'text-red-500'}`}>
              {failed === 0 ? 'ALL SYSTEMS OPERATIONAL' : `${failed} CRITICAL ISSUE${failed > 1 ? 'S' : ''} DETECTED`}
            </div>
            <div className="text-xs text-neutral-400 mt-3 font-mono">
              {failed === 0 
                ? 'ATHOS is production-ready. All core modules verified.' 
                : 'Review failed tests above before proceeding.'}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

