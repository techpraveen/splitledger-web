import { useState } from 'react';
import {
  LifeBuoy,
  Send,
  CheckCircle2,
  AlertCircle,
  Mail,
  UserCircle,
  ArrowRight,
  Sun,
  Moon,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import { api } from '../api/splitledgerApi';

export function SettingsSupportView({
  user,
  dark,
  onToggleDark,
  onOpenProfile,
}: {
  user: { id: string; fullName: string; email: string; upiId: string };
  dark?: boolean;
  onToggleDark?: () => void;
  onOpenProfile?: () => void;
}) {
  const [cat, setCat] = useState<'COMPLAINT' | 'FEEDBACK' | 'OTHER'>('COMPLAINT');
  const [sub, setSub] = useState('');
  const [desc, setDesc] = useState('');
  const [sending, setSending] = useState(false);
  const [tktMsg, setTktMsg] = useState('');
  const [tktErr, setTktErr] = useState('');

  const sendTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setTktErr('');
    setTktMsg('');
    setSending(true);
    try {
      await api.sendSupport({ category: cat, subject: sub.trim(), description: desc.trim() });
      setSub('');
      setDesc('');
      setTktMsg(`Ticket (${cat}) emailed to support@splitledger.in.`);
    } catch (ex: any) {
      setTktErr(ex.message || 'Failed to send ticket.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-lg font-extrabold">Settings & Support</h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Configure your workspace preferences or send a direct support ticket.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Preferences & Account Shortcut */}
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
            <div className="text-xs font-bold uppercase text-slate-500 tracking-wider">Workspace Preferences</div>

            {onToggleDark && (
              <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  {dark ? <Moon className="w-4 h-4 text-emerald-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
                  <div>
                    <div className="text-xs font-bold">Appearance Theme</div>
                    <div className="text-[11px] text-slate-400">{dark ? 'Dark mode active' : 'Light mode active'}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onToggleDark}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                >
                  Switch to {dark ? 'Light' : 'Dark'}
                </button>
              </div>
            )}

            <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <RefreshCw className="w-4 h-4 text-emerald-500" />
                <div>
                  <div className="text-xs font-bold">Live Ledger Sync</div>
                  <div className="text-[11px] text-slate-400">Auto-refreshes balances every 12s</div>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[11px] font-semibold">
                Active
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <div>
                  <div className="text-xs font-bold">Zero-Custody UPI Security</div>
                  <div className="text-[11px] text-slate-400">RS256 JWT + Email OTP verification</div>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[11px] font-semibold">
                Enabled
              </span>
            </div>
          </div>

          {onOpenProfile && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <UserCircle className="w-8 h-8 text-emerald-500 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">{user.fullName}</div>
                  <div className="text-[11px] text-slate-400 truncate">
                    Edit Name, UPI ID, or OTP Password in My Profile
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenProfile}
                className="w-full sm:w-auto justify-center inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shrink-0 cursor-pointer"
              >
                Open Profile <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Right Column: Support Ticket Form */}
        <form
          onSubmit={sendTicket}
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-3.5 h-fit"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-slate-800">
            <span className="flex items-center gap-2 font-bold text-sm">
              <LifeBuoy className="w-4 h-4 text-emerald-500" /> Support Desk
            </span>
            <span className="text-[11px] font-mono text-slate-500 flex items-center gap-1">
              <Mail className="w-3 h-3" /> support@splitledger.in
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {([
              ['COMPLAINT', 'Complaint'],
              ['FEEDBACK', 'Feedback'],
              ['OTHER', 'Other Issues'],
            ] as const).map(([id, lbl]) => (
              <button
                key={id}
                type="button"
                onClick={() => setCat(id)}
                className={`py-2 px-1 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                  cat === id
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <input
            required
            value={sub}
            onChange={(e) => setSub(e.target.value)}
            placeholder="Subject"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
          />
          <textarea
            required
            rows={4}
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="Describe your complaint, feedback, or issue..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
          />

          {tktErr && (
            <div className="text-xs text-rose-500 bg-rose-500/10 border border-rose-500/30 p-2.5 rounded-xl flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 shrink-0" /> {tktErr}
            </div>
          )}
          {tktMsg && (
            <div className="text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 p-2.5 rounded-xl flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" /> {tktMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={sending}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Send className="w-4 h-4" /> {sending ? 'Sending...' : 'Send to Support'}
          </button>
        </form>
      </div>
    </div>
  );
}
