export interface ComplianceRule {
  id: string;
  name: string;
  regulation: string;
  jurisdiction: string;
  pattern: RegExp;
  negativePattern?: RegExp;
  weight: number;
  article: string;
  severity: 'high' | 'medium' | 'low';
}

export interface Violation {
  ruleId: string;
  name: string;
  regulation: string;
  article: string;
  severity: 'high' | 'medium' | 'low';
  snippet: string;
  jurisdiction: string;
}

export interface AnalysisResult {
  score: number;
  violations: Violation[];
  passedRules: string[];
  totalRules: number;
  jurisdiction: string;
}

const RULES_DB: ComplianceRule[] = [
  // EU GDPR
  { id: 'gdpr-consent', name: 'Base Giuridica del Trattamento', regulation: 'GDPR', jurisdiction: 'EU', pattern: /consenso|autorizzazione|permesso|base giuridica|legittimo interesse|obbligo contrattuale/i, weight: -25, article: 'Art. 6 GDPR', severity: 'high' },
  { id: 'gdpr-dpo', name: 'Data Protection Officer', regulation: 'GDPR', jurisdiction: 'EU', pattern: /DPO|Responsabile protezione dati|Data Protection Officer|RPD/i, weight: -20, article: 'Art. 37 GDPR', severity: 'medium' },
  { id: 'gdpr-retention', name: 'Periodo Conservazione Dati', regulation: 'GDPR', jurisdiction: 'EU', pattern: /conservat.*?\d+\s*(anni|mesi|giorni)|retention period|durata trattamento/i, weight: -15, article: 'Art. 5(1)(e) GDPR', severity: 'medium' },
  { id: 'gdpr-rights', name: 'Diritti Interessato', regulation: 'GDPR', jurisdiction: 'EU', pattern: /diritto.*?(accesso|rettifica|cancellazione|oblio|portabilita|opposizione)/i, weight: -20, article: 'Art. 15-22 GDPR', severity: 'high' },
  { id: 'gdpr-breach', name: 'Notifica Data Breach', regulation: 'GDPR', jurisdiction: 'EU', pattern: /violazione.*?dati|data breach|incidente sicurezza/i, negativePattern: /72\s*(ore|hours)|notifich.*?(autorita|garante)/i, weight: -18, article: 'Art. 33 GDPR', severity: 'high' },
  { id: 'gdpr-dpia', name: 'DPIA (Data Protection Impact Assessment)', regulation: 'GDPR', jurisdiction: 'EU', pattern: /DPIA|impatto.*?protezione.*?dati|valutazione rischio/i, weight: -12, article: 'Art. 35 GDPR', severity: 'medium' },
  // AI Act (EU)
  { id: 'ai-transparency', name: 'Trasparenza Sistemi AI', regulation: 'AI Act', jurisdiction: 'EU', pattern: /sistema AI|intelligenza artificiale|automated decision|machine learning/i, negativePattern: /informazioni chiare|spiegazione|trasparenza|utente.*?informato/i, weight: -30, article: 'Art. 13 AI Act', severity: 'high' },
  { id: 'ai-human-oversight', name: 'Supervisione Umana', regulation: 'AI Act', jurisdiction: 'EU', pattern: /supervisione umana|human oversight|intervento umano/i, weight: -25, article: 'Art. 14 AI Act', severity: 'high' },
  { id: 'ai-risk-classification', name: 'Classificazione Rischio AI', regulation: 'AI Act', jurisdiction: 'EU', pattern: /alto rischio|high-risk|rischio inaccettabile|limited risk/i, weight: -20, article: 'Art. 6 AI Act', severity: 'medium' },
  // NIS2 (EU)
  { id: 'nis2-security', name: 'Misure Sicurezza Informatica', regulation: 'NIS2', jurisdiction: 'EU', pattern: /sicurezza.*?(informatica|ret|sistema|rete)|cybersecurity|misure tecniche/i, weight: -15, article: 'Art. 21 NIS2', severity: 'medium' },
  // UK GDPR
  { id: 'uk-consent', name: 'Lawful Basis (UK GDPR)', regulation: 'UK GDPR', jurisdiction: 'UK', pattern: /consent|lawful basis|legitimate interest|contractual obligation/i, weight: -25, article: 'Art. 6 UK GDPR', severity: 'high' },
  { id: 'uk-dpo', name: 'Data Protection Officer (UK)', regulation: 'UK GDPR', jurisdiction: 'UK', pattern: /DPO|Data Protection Officer|ICO registered/i, weight: -20, article: 'Art. 37 UK GDPR', severity: 'medium' },
  { id: 'uk-breach', name: 'Breach Notification (UK)', regulation: 'UK GDPR', jurisdiction: 'UK', pattern: /data breach|security incident|personal data breach/i, negativePattern: /72\s*hours|notify.*?ICO/i, weight: -18, article: 'Art. 33 UK GDPR', severity: 'high' },
  // Swiss FADP
  { id: 'ch-consent', name: 'Base Legale Trattamento (FADP)', regulation: 'FADP', jurisdiction: 'CH', pattern: /consenso|base legale|interesse preponderante|obbligo legale/i, weight: -25, article: 'Art. 6 FADP', severity: 'high' },
  { id: 'ch-dpo', name: 'Consulente Protezione Dati (FADP)', regulation: 'FADP', jurisdiction: 'CH', pattern: /consulente.*?protezione.*?dati|FADP advisor|data protection advisor/i, weight: -15, article: 'Art. 10 FADP', severity: 'medium' },
  { id: 'ch-breach', name: 'Notifica Violazione (FADP)', regulation: 'FADP', jurisdiction: 'CH', pattern: /violazione.*?dati|data breach|incidente sicurezza/i, negativePattern: /IFPDP|FDPIC|notifica.*?autorita/i, weight: -20, article: 'Art. 12 FADP', severity: 'high' },
  { id: 'ch-crossborder', name: 'Trasferimento Transfrontaliero', regulation: 'FADP', jurisdiction: 'CH', pattern: /trasferimento.*?estero|cross-border|paese terzo|adeguatezza/i, weight: -18, article: 'Art. 16-17 FADP', severity: 'medium' },
  // US CCPA
  { id: 'us-consent', name: 'Right to Opt-Out (CCPA)', regulation: 'CCPA', jurisdiction: 'US', pattern: /right to opt.?out|do not sell|opt-out mechanism|sell personal information/i, weight: -25, article: 'CCPA Sec. 1798.120', severity: 'high' },
  { id: 'us-privacy', name: 'Privacy Notice (CCPA)', regulation: 'CCPA', jurisdiction: 'US', pattern: /privacy notice|privacy policy|categories of personal information|purpose of collection/i, weight: -20, article: 'CCPA Sec. 1798.100', severity: 'medium' },
  { id: 'us-deletion', name: 'Right to Deletion (CCPA)', regulation: 'CCPA', jurisdiction: 'US', pattern: /right to delete|request deletion|consumer request/i, weight: -18, article: 'CCPA Sec. 1798.105', severity: 'high' },
  // Germany BDSG
  { id: 'de-consent', name: 'Einwilligung (BDSG)', regulation: 'BDSG', jurisdiction: 'DE', pattern: /einwilligung|zustimmung|verarbeitung\b.*?grundlage/i, weight: -25, article: 'BDSG Sec. 26', severity: 'high' },
  { id: 'de-works-council', name: 'Betriebsrat Beteiligung', regulation: 'BDSG', jurisdiction: 'DE', pattern: /betriebsrat|works council|mitbestimmung/i, weight: -20, article: 'BDSG Sec. 26(2)', severity: 'medium' },
  // France CNIL
  { id: 'fr-consent', name: 'Consentement (CNIL)', regulation: 'CNIL', jurisdiction: 'FR', pattern: /consentement|base legale|finalite.*?traitement/i, weight: -25, article: 'Loi Informatique et Libertés', severity: 'high' },
  { id: 'fr-dpo', name: 'DPO France', regulation: 'CNIL', jurisdiction: 'FR', pattern: /dpo|delegue.*?protection.*?donnees/i, weight: -15, article: 'Art. 37 GDPR + CNIL', severity: 'medium' },
  // Japan APPI
  { id: 'jp-consent', name: 'Consent (APPI)', regulation: 'APPI', jurisdiction: 'JP', pattern: /consent|同意|personal information|個人情報/i, weight: -25, article: 'APPI Art. 15-16', severity: 'high' },
  { id: 'jp-third-party', name: 'Third Party Provision (APPI)', regulation: 'APPI', jurisdiction: 'JP', pattern: /third party|第三者提供|provision to others/i, weight: -20, article: 'APPI Art. 27', severity: 'medium' }
];

export const RULES = RULES_DB;

export function getRulesByJurisdiction(jurisdiction: string): ComplianceRule[] {
  if (jurisdiction === 'ALL') return RULES_DB;
  return RULES_DB.filter(r => r.jurisdiction === jurisdiction);
}

export function analyzeDocument(text: string, jurisdiction: string = 'EU'): AnalysisResult {
  const rules = getRulesByJurisdiction(jurisdiction);
  let score = 100;
  const violations: Violation[] = [];
  const passedRules: string[] = [];

  for (const rule of rules) {
    const hasPositive = rule.pattern.test(text);
    const hasNegative = rule.negativePattern ? rule.negativePattern.test(text) : false;

    if (rule.negativePattern) {
      if (hasPositive && !hasNegative) {
        score += rule.weight;
        const match = text.match(rule.pattern);
        violations.push({
          ruleId: rule.id,
          name: rule.name,
          regulation: rule.regulation,
          article: rule.article,
          severity: rule.severity,
          snippet: match ? match[0].substring(0, 120) : '',
          jurisdiction: rule.jurisdiction
        });
      } else {
        passedRules.push(rule.id);
      }
    } else {
      if (!hasPositive) {
        score += rule.weight;
        violations.push({
          ruleId: rule.id,
          name: rule.name,
          regulation: rule.regulation,
          article: rule.article,
          severity: rule.severity,
          snippet: `Riferimento a "${rule.name}" non trovato nel documento`,
          jurisdiction: rule.jurisdiction
        });
      } else {
        passedRules.push(rule.id);
      }
    }
  }

  return {
    score: Math.max(0, Math.min(100, score)),
    violations,
    passedRules,
    totalRules: rules.length,
    jurisdiction
  };
}
