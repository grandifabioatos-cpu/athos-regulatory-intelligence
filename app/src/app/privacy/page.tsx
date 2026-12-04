export default function PrivacyPage() {
  return (
    <div className="min-h-screen py-24 px-8">
      <div className="max-w-3xl mx-auto space-y-12">
        <div>
          <h1 className="text-5xl font-bold tracking-tighter mb-4">PRIVACY & TERMS</h1>
          <p className="text-neutral-400 text-lg">Last updated: December 2026</p>
        </div>

        <section className="space-y-6">
          <h2 className="text-2xl font-bold tracking-tight border-b border-neutral-800 pb-2">1. Data Processing</h2>
          <p className="text-neutral-300 leading-relaxed">
            ATHOS operates as a <strong>client-side only application</strong>. All document analysis is performed 
            locally in your browser using deterministic rule-based engines. No document content is transmitted 
            to external servers, third-party APIs, or cloud storage.
          </p>
          <p className="text-neutral-300 leading-relaxed">
            Analysis history is stored exclusively in your browser's localStorage, encrypted with AES-256-GCM 
            via the Web Crypto API. Encryption keys are generated locally and never leave your device. 
            You retain full control: clearing browser data permanently deletes all records.
          </p>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-bold tracking-tight border-b border-neutral-800 pb-2">2. Regulatory Calendar Data</h2>
          <p className="text-neutral-300 leading-relaxed">
            Deadline information is sourced from official public legislative databases including EUR-Lex 
            (European Union), UK Parliament Bills, California OAG, and Swiss Fedlex. This data consists 
            of publicly available legislative acts and their published dates of application. No personal 
            data is collected through this feature.
          </p>
          <p className="text-neutral-300 leading-relaxed">
            Calendar data is cached locally for 24 hours to reduce API calls. Cached entries contain only 
            legislative metadata (title, date, jurisdiction) — no user-specific information.
          </p>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-bold tracking-tight border-b border-neutral-800 pb-2">3. Security Measures</h2>
          <ul className="space-y-3 text-neutral-300">
            <li className="flex items-start gap-3">
              <span className="text-emerald-500 mt-1">✓</span>
              <span><strong>AES-256-GCM encryption</strong> for all locally stored audit trail data</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-emerald-500 mt-1">✓</span>
              <span><strong>Content Security Policy</strong> headers prevent XSS and unauthorized script execution</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-emerald-500 mt-1">✓</span>
              <span><strong>X-Frame-Options: DENY</strong> prevents clickjacking attacks</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-emerald-500 mt-1">✓</span>
              <span><strong>Zero external dependencies</strong> at runtime — no CDN scripts, no analytics, no trackers</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-emerald-500 mt-1">✓</span>
              <span><strong>Input sanitization</strong> removes HTML tags and enforces length limits before processing</span>
            </li>
          </ul>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-bold tracking-tight border-b border-neutral-800 pb-2">4. Disclaimer</h2>
          <p className="text-neutral-300 leading-relaxed">
            ATHOS provides <strong>deterministic regulatory analysis based on predefined rule sets</strong>. 
            Results are reproducible and verifiable but do not constitute legal advice. Users should consult 
            qualified legal professionals for compliance decisions affecting their organization.
          </p>
          <p className="text-neutral-300 leading-relaxed">
            The clause library contains standardized legal text templates derived from GDPR, AI Act, FADP, 
            CCPA, BDSG, CNIL, and APPI regulations. These templates are provided as starting points and 
            must be adapted to specific organizational contexts by qualified counsel.
          </p>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-bold tracking-tight border-b border-neutral-800 pb-2">5. User Rights</h2>
          <p className="text-neutral-300 leading-relaxed">
            Since ATHOS processes no personal data on servers and stores all data locally encrypted:
          </p>
          <ul className="space-y-2 text-neutral-300 ml-6 list-disc">
            <li>You have <strong>full ownership</strong> of all analysis data</li>
            <li>You can <strong>permanently delete</strong> all records via the Audit Trail page</li>
            <li>No data portability request is needed — data is already in your possession</li>
            <li>No right to erasure request is needed — clearing browser storage achieves immediate deletion</li>
          </ul>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-bold tracking-tight border-b border-neutral-800 pb-2">6. Contact</h2>
          <p className="text-neutral-300 leading-relaxed">
            For questions regarding this privacy policy or the technical implementation of security measures, 
            refer to the project repository or documentation. ATHOS is an independent engineering project 
            developed with transparency and user sovereignty as core principles.
          </p>
        </section>

        <div className="pt-8 border-t border-neutral-800 text-[10px] uppercase tracking-widest text-neutral-600">
          <div className="flex justify-between">
            <span>ATHOS SYSTEMS — INDEPENDENT ENGINEERING</span>
            <span>DOCUMENT VERSION 1.0</span>
          </div>
        </div>
      </div>
    </div>
  );
}
