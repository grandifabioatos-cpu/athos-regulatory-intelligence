import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const response = await fetch(
      'https://eur-lex.europa.eu/api/legislative-acts?format=json&language=IT&page=1&pageSize=30&sort=date&order=asc',
      { 
        headers: { 'Accept': 'application/json' },
        cache: 'no-store'
      }
    );
    
    if (!response.ok) throw new Error(`EUR-Lex returned ${response.status}`);
    
    const data = await response.json();
    
    return NextResponse.json({
      success: true,
      source: 'EUR-Lex Official API',
      timestamp: new Date().toISOString(),
      items: data.items || []
    }, {
      headers: {
        'Cache-Control': 'no-store, max-age=0'
      }
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      source: 'fallback',
      timestamp: new Date().toISOString(),
      items: [],
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { 
      status: 200,
      headers: { 'Cache-Control': 'no-store, max-age=0' }
    });
  }
}
