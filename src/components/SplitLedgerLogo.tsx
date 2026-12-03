export function SplitLedgerLogo({ size = 'md', forceLight = false }: { size?: 'sm'|'md'|'lg'; forceLight?: boolean }) {
  const px = size === 'sm' ? 30 : size === 'lg' ? 46 : 38;
  const cls = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';
  return (
    <div className="inline-flex items-center gap-3 select-none">
      <svg width={px} height={px} viewBox="0 0 48 48" fill="none" className="shrink-0 drop-shadow-md">
        <defs>
          <linearGradient id="slBg" x1="2" y1="2" x2="46" y2="46" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#10B981" /><stop offset="100%" stopColor="#0F766E" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="44" height="44" rx="14" fill="url(#slBg)" />
        <rect x="3" y="3" width="42" height="42" rx="13" stroke="#FFFFFF" strokeOpacity="0.25" strokeWidth="1.5" />
        <path d="M13.5 16C13.5 13.8 15.3 12 17.5 12H27.5L21 21.5H13.5V16Z" fill="#FFFFFF" />
        <path d="M34.5 32C34.5 34.2 32.7 36 30.5 36H20.5L27 26.5H34.5V32Z" fill="#FFFFFF" fillOpacity="0.92" />
        <path d="M33 13.5L15 34.5" stroke="#064E3B" strokeWidth="3.6" strokeLinecap="round" />
        <circle cx="33" cy="14" r="2.5" fill="#6EE7B7" />
        <circle cx="15" cy="34" r="2.5" fill="#6EE7B7" />
      </svg>
      <div className="flex flex-col leading-none">
        <span className={`font-extrabold tracking-tight ${cls} ${forceLight ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
          Split<span className="text-emerald-500 dark:text-emerald-400">Ledger</span>
        </span>
        {size !== 'sm' && <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-600/80 dark:text-emerald-400/80 mt-0.5">Zero-Custody UPI</span>}
      </div>
    </div>
  );
}
