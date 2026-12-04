export interface RegulatoryDeadline {
  id: string;
  regulation: string;
  jurisdiction: string;
  flag: string;
  milestone: string;
  date: string;
  severity: 'critical' | 'high' | 'medium';
  description: string;
}

export const DEADLINES: RegulatoryDeadline[] = [
  {
    id: 'ai-act-gpa-2026',
    regulation: 'AI Act',
    jurisdiction: 'EU',
    flag: '🇪🇺',
    milestone: 'Obblighi Trasparenza GPAI',
    date: '2026-08-02',
    severity: 'critical',
    description: 'Entrata in vigore obblighi di trasparenza per modelli di IA general-purpose (GPAI).'
  },
  {
    id: 'ai-act-high-risk-2026',
    regulation: 'AI Act',
    jurisdiction: 'EU',
    flag: '🇪🇺',
    milestone: 'Sistemi Alto Rischio',
    date: '2026-08-02',
    severity: 'critical',
    description: 'Piena applicabilità requisiti per sistemi AI ad alto rischio (HR).'
  },
  {
    id: 'dora-icts-2026',
    regulation: 'DORA',
    jurisdiction: 'EU',
    flag: '🇪🇺',
    milestone: 'Test Penetrazione ICT',
    date: '2026-01-17',
    severity: 'high',
    description: 'Scadenza per test avanzati di penetrazione basati sulle minacce (TLPT).'
  },
  {
    id: 'gdpr-review-2026',
    regulation: 'GDPR',
    jurisdiction: 'EU',
    flag: '🇪🇺',
    milestone: 'Review Quadriennale',
    date: '2026-05-25',
    severity: 'medium',
    description: 'Valutazione Commissione Europea sull\'applicazione del regolamento.'
  },
  {
    id: 'uk-data-reform-2026',
    regulation: 'UK Data Reform',
    jurisdiction: 'UK',
    flag: '🇬🇧',
    milestone: 'Data Protection Digital Bill',
    date: '2026-06-30',
    severity: 'medium',
    description: 'Implementazione completa riforme post-Brexit su DPIA e DPO.'
  },
  {
    id: 'us-cpra-2026',
    regulation: 'CPRA/CCPA',
    jurisdiction: 'US',
    flag: '🇺🇸',
    milestone: 'Enforcement Completo',
    date: '2026-07-01',
    severity: 'high',
    description: 'Inizio sanzioni attive California Privacy Protection Agency.'
  },
  {
    id: 'nis2-2026',
    regulation: 'NIS2',
    jurisdiction: 'EU',
    flag: '🇪🇺',
    milestone: 'Reporting Incidenti Maggiori',
    date: '2026-10-17',
    severity: 'high',
    description: 'Pieno recepimento nazionale e obbligo reporting incidenti entro 24h.'
  },
  {
    id: 'swiss-2027',
    regulation: 'FADP/LPD',
    jurisdiction: 'CH',
    flag: '🇨🇭',
    milestone: 'Adeguamento Tecnico',
    date: '2027-01-01',
    severity: 'medium',
    description: 'Scadenza adeguamento registri trattamenti per PMI svizzere.'
  }
];

export function getDeadlinesForMonth(year: number, month: number): RegulatoryDeadline[] {
  return DEADLINES.filter(d => {
    const date = new Date(d.date);
    return date.getFullYear() === year && date.getMonth() === month;
  });
}

export function getDeadlinesForDay(year: number, month: number, day: number): RegulatoryDeadline[] {
  return DEADLINES.filter(d => {
    const date = new Date(d.date);
    return date.getFullYear() === year && date.getMonth() === month && date.getDate() === day;
  });
}

export function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

export function firstDayOfMonth(year: number, month: number): number {
  const day = new Date(year, month, 1).getDay();
  return day === 0 ? 6 : day - 1; // Lunedì = 0
}

export function daysUntil(dateStr: string): number {
  const target = new Date(dateStr);
  const now = new Date();
  now.setHours(0,0,0,0);
  target.setHours(0,0,0,0);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export const WEEKDAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
