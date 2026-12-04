
// Sanitizzazione input per prevenire injection e leakage accidentale
export function sanitizeInput(text: string): string {
  return text
    .replace(/[<>]/g, '') // Rimuove tag HTML potenzialmente malevoli
    .substring(0, 10000); // Hard limit per prevenire DoS locale o crash memoria
}

// Modifica la funzione analyzeDocument esistente per usare sanitizeInput
// Sostituisci la riga: const rules = getRulesByJurisdiction(jurisdiction);
// Con:
/*
  const cleanText = sanitizeInput(text);
  const rules = getRulesByJurisdiction(jurisdiction);
  let score = 100;
  ...
  E usa cleanText invece di text nei test delle regex
*/
