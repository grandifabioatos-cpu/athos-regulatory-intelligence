const CACHE_KEY = 'athos_deadlines_cache_v2';
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 ore

interface CacheEntry {
  data: any[];
  timestamp: number;
  source: 'live' | 'fallback';
}

export async function getCachedDeadlines(): Promise<{ data: any[]; age: number; source: string }> {
  const cached = localStorage.getItem(CACHE_KEY);
  
  if (cached) {
    try {
      const entry: CacheEntry = JSON.parse(cached);
      const age = Date.now() - entry.timestamp;
      
      if (age < CACHE_TTL_MS) {
        console.log(`[ATHOS Cache] Using ${entry.source} data (${Math.floor(age / 60000)}m old)`);
        return { data: entry.data, age, source: entry.source };
      }
      
      console.log(`[ATHOS Cache] Expired (${Math.floor(age / 3600000)}h old), refreshing`);
    } catch (e) {
      console.warn('[ATHOS Cache] Corrupt entry, clearing');
      localStorage.removeItem(CACHE_KEY);
    }
  }
  
  console.log('[ATHOS Cache] Miss - fetching fresh data');
  const { fetchRealDeadlines } = await import('./real-regulatory-api');
  const freshData = await fetchRealDeadlines();
  
  const entry: CacheEntry = {
    data: freshData,
    timestamp: Date.now(),
    source: freshData.length > 5 ? 'live' : 'fallback'
  };
  
  localStorage.setItem(CACHE_KEY, JSON.stringify(entry));
  
  return { data: freshData, age: 0, source: entry.source };
}

export function clearDeadlineCache(): void {
  localStorage.removeItem(CACHE_KEY);
  console.log('[ATHOS Cache] Cleared');
}

export function formatAge(age: number): string {
  if (age < 60000) return 'just now';
  if (age < 3600000) return `${Math.floor(age / 60000)}m ago`;
  if (age < 86400000) return `${Math.floor(age / 3600000)}h ago`;
  return `${Math.floor(age / 86400000)}d ago`;
}
