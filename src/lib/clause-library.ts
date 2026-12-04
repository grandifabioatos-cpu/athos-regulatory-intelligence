export interface ClauseRemediation {
  ruleId: string;
  title: string;
  legalText: string;
  note: string;
}

export const CLAUSE_LIBRARY: Record<string, ClauseRemediation> = {
  'gdpr-consent': {
    ruleId: 'gdpr-consent',
    title: 'Clausola Base Giuridica (Art. 6 GDPR)',
    legalText: "Il trattamento dei dati personali dell'interessato e' fondato sull'art. 6, par. 1, lett. a) del Regolamento UE 2016/679 (GDPR), ovvero sul consenso esplicito, libero, specifico, informato e inequivocabile dell'interessato.",
    note: "Adattare in base alla specifica finalita' del trattamento."
  },
  'gdpr-dpo': {
    ruleId: 'gdpr-dpo',
    title: 'Nomina DPO (Art. 37 GDPR)',
    legalText: "Ai sensi dell'art. 37 del Regolamento UE 2016/679, il Titolare ha designato un Responsabile della protezione dei dati (DPO/RPD), contattabile all'indirizzo email [INSERIRE EMAIL] per tutte le questioni relative al trattamento dei dati personali.",
    note: "Obbligatorio per autorita' pubbliche o trattamenti su larga scala."
  },
  'gdpr-retention': {
    ruleId: 'gdpr-retention',
    title: 'Periodo di Conservazione (Art. 5 GDPR)',
    legalText: "I dati personali sono trattati e conservati per il periodo strettamente necessario al conseguimento delle finalita' per cui sono stati raccolti e, comunque, non oltre [INSERIRE DURATA] dalla cessazione del rapporto contrattuale.",
    note: "Specificare sempre la durata esatta o i criteri di determinazione."
  },
  'ai-transparency': {
    ruleId: 'ai-transparency',
    title: 'Informativa Trasparenza AI (Art. 13 AI Act)',
    legalText: "L'interessato e' informato che sta interagendo con un sistema di intelligenza artificiale. Il sistema opera in modo trasparente e fornisce informazioni chiare e comprensibili sulle sue capacita', limitazioni e logica di funzionamento, conformemente all'Art. 13 del Regolamento UE 2024/1689 (AI Act).",
    note: "Necessario per sistemi ad alto rischio o interazione umana."
  },
  'ai-human-oversight': {
    ruleId: 'ai-human-oversight',
    title: 'Supervisione Umana (Art. 14 AI Act)',
    legalText: "Il sistema di IA e' progettato e sviluppato in modo da consentire un'efficace supervisione umana durante il periodo di utilizzo. La persona incaricata della supervisione ha la competenza, la formazione e l'autorita' necessarie per interrompere o ignorare l'output del sistema.",
    note: "Fondamentale per evitare decisioni automatizzate pregiudizievoli."
  },
  'uk-consent': {
    ruleId: 'uk-consent',
    title: 'Lawful Basis Clause (UK GDPR)',
    legalText: "The processing of personal data is based on Article 6(1)(a) of the UK GDPR, namely the explicit, freely given, specific, informed and unambiguous consent of the data subject.",
    note: "Adapt based on specific processing purpose."
  },
  'uk-dpo': {
    ruleId: 'uk-dpo',
    title: 'DPO Appointment (UK GDPR)',
    legalText: "In accordance with Article 37 of the UK GDPR, the Controller has appointed a Data Protection Officer (DPO), contactable at [INSERT EMAIL] for all matters relating to personal data processing.",
    note: "Required for public authorities or large-scale processing."
  },
  'ch-consent': {
    ruleId: 'ch-consent',
    title: 'Base Legale Trattamento (Art. 6 FADP)',
    legalText: "Il trattamento dei dati personali e' fondato sull'art. 6 della Legge federale sulla protezione dei dati (FADP/LPD), ovvero sul consenso dell'interessato o su un interesse preponderante del titolare del trattamento.",
    note: "Adattare secondo la finalita' specifica del trattamento."
  },
  'ch-crossborder': {
    ruleId: 'ch-crossborder',
    title: 'Trasferimento Transfrontaliero (Art. 16-17 FADP)',
    legalText: "I dati personali trasferiti verso paesi terzi sono protetti da adeguate garanzie conformemente agli artt. 16-17 FADP, inclusi clausole contrattuali tipo o decisioni di adeguatezza del Consiglio federale.",
    note: "Verificare lista paesi con adeguatezza riconosciuta."
  },
  'us-consent': {
    ruleId: 'us-consent',
    title: 'Right to Opt-Out (CCPA)',
    legalText: "Consumers have the right to direct a business that sells their personal information to third parties not to sell their personal information. This right may be exercised by submitting a verifiable consumer request.",
    note: "Must provide 'Do Not Sell My Personal Information' link."
  },
  'us-privacy': {
    ruleId: 'us-privacy',
    title: 'Privacy Notice (CCPA)',
    legalText: "This Privacy Notice describes the categories of personal information we collect, the purposes for which it is used, and the rights of California consumers under the CCPA.",
    note: "Must be updated annually."
  },
  'de-consent': {
    ruleId: 'de-consent',
    title: 'Einwilligung (BDSG)',
    legalText: "Die Verarbeitung personenbezogener Daten erfolgt auf Grundlage der ausdrücklichen Einwilligung der betroffenen Person gemäß § 26 BDSG i.V.m. Art. 6 DSGVO.",
    note: "Einwilligung muss dokumentiert werden."
  },
  'fr-consent': {
    ruleId: 'fr-consent',
    title: 'Consentement (CNIL)',
    legalText: "Le traitement des données personnelles est fondé sur le consentement explicite de la personne concernée, conformément à la loi Informatique et Libertés et au RGPD.",
    note: "Le consentement doit être libre, spécifique et éclairé."
  },
  'jp-consent': {
    ruleId: 'jp-consent',
    title: 'Consent (APPI)',
    legalText: "The acquisition of personal information shall be conducted with the consent of the principal, except in cases specified by the Act on Protection of Personal Information (APPI).",
    note: "Consent must be obtained for sensitive personal information."
  }
};

export function getRemediation(ruleId: string): ClauseRemediation | null {
  return CLAUSE_LIBRARY[ruleId] || null;
}
