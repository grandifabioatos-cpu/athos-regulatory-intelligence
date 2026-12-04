import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    timestamp: new Date().toISOString(),
    serverTime: new Date().toLocaleTimeString('it-IT'),
    nodeVersion: process.version,
    environment: process.env.NODE_ENV,
    tests: {
      criticalFiles: { status: 'SKIP', details: 'Client-side check' },
      eurLexApi: { status: 'SKIP', details: 'Client-side check' },
      webCrypto: { status: 'SKIP', details: 'Client-side check' }
    },
    summary: { totalTests: 3, passed: 0, failed: 0, skipped: 3 }
  });
}
