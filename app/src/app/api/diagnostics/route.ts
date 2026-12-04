import { NextResponse } from 'next/server';
import { existsSync } from 'fs';
import { join } from 'path';

export async function GET() {
  const projectRoot = process.cwd();
  
  // Test 1: File critici esistenti
  const criticalFiles = [
    'src/app/page.tsx',
    'src/app/layout.tsx',
    'src/app/globals.css',
    'src/app/dashboard/page.tsx',
    'src/components/HeroSection.tsx',
    'src/components/AnalyzerSection.tsx',
    'src/components/SystemStatusBar.tsx',
    'src/lib/compliance-engine.ts',
    'src/lib/clause-library.ts',
    'src/lib/pdf-generator.tsx',
    'src/lib/local-vault.ts',
    'src/lib/regulatory-calendar.ts',
    'src/lib/real-regulatory-api.ts',
    'src/lib/deadline-cache.ts',
    'src/app/api/deadlines/route.ts'
  ];

  const fileChecks = criticalFiles.map(file => ({
    file,
    exists: existsSync(join(projectRoot, file))
  }));

  const allFilesExist = fileChecks.every(f => f.exists);

  // Test 2: EUR-Lex API reachable
  let eurLexStatus = 'unknown';
  try {
    const res = await fetch('https://eur-lex.europa.eu/api/legislative-acts?format=json&language=IT&page=1&pageSize=1', {
      cache: 'no-store',
      signal: AbortSignal.timeout(5000)
    });
    eurLexStatus = res.ok ? 'reachable' : `error-${res.status}`;
  } catch (e) {
    eurLexStatus = `unreachable: ${e instanceof Error ? e.message : 'unknown'}`;
  }

  // Test 3: Web Crypto API disponibile (contesto server = no, ma verifichiamo)
  const cryptoAvailable = typeof globalThis.crypto !== 'undefined';

  return NextResponse.json({
    timestamp: new Date().toISOString(),
    serverTime: new Date().toLocaleTimeString('it-IT'),
    nodeVersion: process.version,
    environment: process.env.NODE_ENV,
    tests: {
      criticalFiles: {
        status: allFilesExist ? 'PASS' : 'FAIL',
        details: fileChecks
      },
      eurLexApi: {
        status: eurLexStatus === 'reachable' ? 'PASS' : 'WARN',
        details: eurLexStatus
      },
      webCrypto: {
        status: cryptoAvailable ? 'PASS' : 'INFO (client-side only)',
        details: cryptoAvailable
      }
    },
    summary: {
      totalTests: 3,
      passed: [allFilesExist, eurLexStatus === 'reachable', cryptoAvailable].filter(Boolean).length,
      failed: [!allFilesExist, eurLexStatus !== 'reachable', !cryptoAvailable].filter(Boolean).length
    }
  });
}
