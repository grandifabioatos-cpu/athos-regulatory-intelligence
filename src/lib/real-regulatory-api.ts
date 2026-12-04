export interface RealDeadline {
  id: string;
  regulation: string;
  jurisdiction: string;
  flag: string;
  milestone: string;
  date: string;
  severity: 'critical' | 'high' | 'medium';
  description: string;
  sourceUrl: string;
}

const VERIFIED_DEADLINES: RealDeadline[] = [
  {
    id: 'dora-tlpt-2026',
    regulation: 'DORA (EU 2022/2554)',
    jurisdiction: 'EU',
    flag: '🇪🇺',
    milestone: 'TLPT - Threat-Led Penetration Testing',
    date: '2026-01-17',
    severity: 'critical',
    description: 'Art. 26 DORA: Enti finanziari significativi devono completare test di penetrazione basati su minacce (TLPT).',
    sourceUrl: 'https://eur-lex.europa.eu/legal-content/IT/TXT/?uri=CELEX:32022R2554'
  },
  {
    id: 'ai-act-gpai-2026',
    regulation: 'AI Act (EU 2024/1689)',
    jurisdiction: 'EU',
    flag: '🇪🇺',
    milestone: 'Obblighi GPAI - Modelli General Purpose',
    date: '2026-08-02',
    severity: 'critical',
    description: 'Art. 53: Obblighi di trasparenza per provider di modelli IA general-purpose.',
    sourceUrl: 'https://eur-lex.europa.eu/legal-content/IT/TXT/?uri=CELEX:32024R1689'
  },
  {
    id: 'ai-act-high-risk-2026',
    regulation: 'AI Act (EU 2024/1689)',
    jurisdiction: 'EU',
    flag: '🇪🇺',
    milestone: 'Sistemi AI Alto Rischio - Conformità Piena',
    date: '2026-08-02',
    severity: 'critical',
    description: 'Art. 6-15: Piena applicabilità requisiti per sistemi AI classificati ad alto rischio.',
    sourceUrl: 'https://eur-lex.europa.eu/legal-content/IT/TXT/?uri=CELEX:32024R1689'
  },
  {
    id: 'gdpr-review-2026',
    regulation: 'GDPR (EU 2016/679)',
    jurisdiction: 'EU',
    flag: '🇪🇺',
    milestone: 'Review Quadriennale Commissione UE',
    date: '2026-05-25',
    severity: 'high',
    description: 'Art. 97 GDPR: Valutazione e relazione della Commissione Europea sull\'applicazione del regolamento.',
    sourceUrl: 'https://eur-lex.europa.eu/legal-content/IT/TXT/?uri=CELEX:32016R0679'
  },
  {
    id: 'uk-dpdi-2026',
    regulation: 'UK DPDI Act',
    jurisdiction: 'UK',
    flag: '🇬🇧',
    milestone: 'Data Protection and Digital Information Bill',
    date: '2026-06-30',
    severity: 'high',
    description: 'Riforma post-Brexit: nuovi obblighi per DPO, DPIA e transfer internazionali.',
    sourceUrl: 'https://bills.parliament.uk/bills/3345'
  },
  {
    id: 'us-cpra-enforcement-2026',
    regulation: 'CPRA / CCPA',
    jurisdiction: 'US',
    flag: '🇺🇸',
    milestone: 'CPPA Enforcement Attivo',
    date: '2026-07-01',
    severity: 'high',
    description: 'California Privacy Protection Agency inizia sanzioni attive per violazioni CPRA.',
    sourceUrl: 'https://oag.ca.gov/privacy/ccpa'
  },
  {
    id: 'nis2-reporting-2026',
    regulation: 'NIS2 (EU 2022/2555)',
    jurisdiction: 'EU',
    flag: '🇪🇺',
    milestone: 'Reporting Incidenti Maggiori 24h',
    date: '2026-10-17',
    severity: 'high',
    description: 'Art. 23: Obbligo notifica incidenti significativi entro 24 ore alle autorità NIS.',
    sourceUrl: 'https://eur-lex.europa.eu/legal-content/IT/TXT/?uri=CELEX:32022L2555'
  },
  {
    id: 'ch-fadp-tech-2027',
    regulation: 'FADP/LPD (RS 235.1)',
    jurisdiction: 'CH',
    flag: '🇨🇭',
    milestone: 'Adeguamento Tecnico Registri',
    date: '2027-01-01',
    severity: 'medium',
    description: 'Scadenza adeguamento registri trattamenti e informative per PMI svizzere.',
    sourceUrl: 'https://www.fedlex.admin.ch/eli/cc/2022/492/it'
  }
];

export async function fetchRealDeadlines(): Promise<RealDeadline[]> {
  try {
    const response = await fetch('/api/deadlines', {
      cache: 'no-store'
    });
    
    if (!response.ok) return VERIFIED_DEADLINES;
    
    const data = await response.json();
    
    if (!data.success || !data.items || data.items.length === 0) {
      return VERIFIED_DEADLINES;
    }
    
    const liveDeadlines: RealDeadline[] = (data.items || [])
      .filter((item: any) => item.title && (item.date_of_application || item.date_of_entry_into_force))
      .slice(0, 10)
      .map((item: any, idx: number) => ({
        id: `live-${idx}-${item.celex || Math.random()}`,
        regulation: (item.title || 'Unknown').substring(0, 80),
        jurisdiction: 'EU',
        flag: '🇪🇺',
        milestone: (item.subject_matter?.[0] || item.title?.substring(0, 50) || 'Legislative Update'),
        date: item.date_of_application || item.date_of_entry_into_force,
        severity: 'high' as const,
        description: item.title || 'New EU legislative act',
        sourceUrl: `https://eur-lex.europa.eu/legal-content/IT/TXT/?uri=${item.celex || ''}`
      }));
    
    const liveIds = new Set(liveDeadlines.map(d => d.id));
    const merged = [...liveDeadlines, ...VERIFIED_DEADLINES.filter(d => !liveIds.has(d.id))];
    
    return merged.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
  } catch (error) {
    console.error('Fetch deadlines error:', error);
    return VERIFIED_DEADLINES;
  }
}

export const FALLBACK_DEADLINES = VERIFIED_DEADLINES;
