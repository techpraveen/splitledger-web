import { Code2, Rocket, CheckCircle2, Clock, Terminal, Cpu, Lock } from 'lucide-react';

interface ReleaseNote { version: string; date: string; status: 'LIVE' | 'NEXT' | 'PLANNED'; title: string; notes: string; }

const DEFAULT_RELEASES: ReleaseNote[] = [
  { version: 'v1.0.0-MVP', date: 'Dec 2026', status: 'LIVE', title: 'Core Microservices & Zero-Custody UPI', notes: '10-container Docker stack (Spring Boot 4.2, Kafka, MySQL, Redis, Caddy), OTP auth, equal/tagged/custom splits, UTR claim/verify with email alerts, and support routing.' },
  { version: 'v1.1.0', date: 'Jan 2027', status: 'NEXT', title: 'Analytics & React Native Companion App', notes: 'Category spend charts, monthly group summaries, and React Native / Expo Android & iOS companion app.' },
  { version: 'v2.0.0', date: 'Q2 2027', status: 'PLANNED', title: 'Automated Bank Webhook & Recurring Bills', notes: 'Automated UPI collect intents, recurring monthly flatmate rent/utility schedules, and PDF ledger exports.' },
];

const TECH_SKILLS = [
  { area: 'Core Backend', items: 'Java 21, Spring Boot 4.2.0, Spring WebFlux, REST APIs, Maven Multi-Module' },
  { area: 'Event Streaming & Cache', items: 'Apache Kafka (KRaft), Async Event Consumers, Redis (OTP & Rate Limiting)' },
  { area: 'Security & Gateway', items: 'Spring Cloud Gateway, Spring Security, Asymmetric RS256 JWT, Gmail SMTP OTP' },
  { area: 'Data & Migrations', items: 'MySQL 8.0, Spring Data JPA / Hibernate, Flyway Schema Migrations' },
  { area: 'DevOps & Edge', items: 'Docker, Docker Compose (10-Container Stack), Caddy Automatic HTTPS Reverse Proxy' },
  { area: 'Frontend & Mobile', items: 'React 18, TypeScript, Tailwind CSS v4, Vite, React Native / Expo' },
];

export function DeveloperReleaseView() {
  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950/70 text-white rounded-2xl border border-emerald-500/20 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-lg">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[11px] font-bold uppercase tracking-wider">
            <Code2 className="w-3.5 h-3.5" /> Lead Architect & Developer
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Praveen Kumar Pandey</h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
            Backend & Cloud Microservices Engineer specializing in distributed event-driven systems, high-concurrency fintech ledgers, and containerized deployments. Architected SplitLedger end-to-end to eliminate wallet custody and settle group expenses directly over UPI.
          </p>
        </div>
        <div className="flex sm:flex-col gap-2.5 shrink-0">
          <a href="https://www.linkedin.com/in/praveenkpandey/" target="_blank" rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0A66C2] hover:bg-[#004182] text-white text-xs font-bold shadow-md transition">
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19M18.5 18.5V13.2A3.26 3.26 0 0 0 15.24 9.94C14.39 9.94 13.4 10.46 12.92 11.24V10.13H10.13V18.5H12.92V13.57C12.92 12.8 13.54 12.17 14.31 12.17A1.4 1.4 0 0 1 15.71 13.57V18.5H18.5M6.88 8.56A1.68 1.68 0 0 0 8.56 6.88C8.56 5.95 7.81 5.19 6.88 5.19A1.69 1.69 0 0 0 5.19 6.88C5.19 7.81 5.95 8.56 6.88 8.56M8.27 18.5V10.13H5.5V18.5H8.27Z"/></svg> LinkedIn Profile
          </a>
          <a href="https://github.com/techpraveen/splitledger" target="_blank" rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-xs font-bold transition">
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5c.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34c-.46-1.16-1.11-1.47-1.11-1.47c-.91-.62.07-.6.07-.6c1 .07 1.53 1.03 1.53 1.03c.87 1.52 2.34 1.07 2.91.83c.09-.65.35-1.09.63-1.34c-2.22-.25-4.55-1.11-4.55-4.92c0-1.11.38-2 1.03-2.71c-.1-.25-.45-1.29.1-2.64c0 0 .84-.27 2.75 1.02c.79-.22 1.65-.33 2.5-.33c.85 0 1.71.11 2.5.33c1.91-1.29 2.75-1.02 2.75-1.02c.55 1.35.2 2.39.1 2.64c.65.71 1.03 1.6 1.03 2.71c0 3.82-2.34 4.66-4.57 4.91c.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z"/></svg> GitHub Repo
          </a>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div className="flex items-center gap-2 font-bold text-base border-b border-slate-100 dark:border-slate-800 pb-3">
          <Cpu className="w-4 h-4 text-emerald-500" /> Backend & Full-Stack Engineering Stack
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {TECH_SKILLS.map((s) => (
            <div key={s.area} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">{s.area}</div>
              <div className="text-xs text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">{s.items}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2 font-bold text-base"><Rocket className="w-4 h-4 text-emerald-500" /> Official Release Roadmap</div>
          <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1"><Lock className="w-3 h-3 text-emerald-500" /> Read-Only Changelog</span>
        </div>
        <div className="space-y-3">
          {DEFAULT_RELEASES.map((r) => (
            <div key={r.version} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2"><span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-mono text-xs font-bold">{r.version}</span><span className="font-bold text-sm">{r.title}</span></div>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400">{r.status === 'LIVE' ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> : <Clock className="w-3.5 h-3.5 text-amber-400" />} {r.status} • {r.date}</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{r.notes}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
