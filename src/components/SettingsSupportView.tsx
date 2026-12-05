import { useState } from 'react';
import {
  LifeBuoy,
  Send,
  CheckCircle2,
  AlertCircle,
  Mail,
  Sun,
  Moon,
  ShieldCheck,
  RefreshCw,
  Trash2,
  Lock,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { api, clearToken } from '../api/splitledgerApi';

export function SettingsSupportView({
  dark,
  onToggleDark,
  onAccountDeleted,
}: {
  dark?: boolean;
  onToggleDark?: () => void;
  onAccountDeleted?: () => void;
}) {
  const [cat, setCat] = useState<'COMPLAINT' | 'FEEDBACK' | 'OTHER'>('COMPLAINT');
  const [sub, setSub] = useState('');
  const [desc, setDesc] = useState('');
  const [sending, setSending] = useState(false);
  const [tktMsg, setTktMsg] = useState('');
  const [tktErr, setTktErr] = useState('');

  const [showDeleteBox, setShowDeleteBox] = useState(false);
  const [delPassword, setDelPassword] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [delErr, setDelErr] = useState('');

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

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setDelErr('');
    if (!delPassword.trim()) {
      setDelErr('Please enter your account password to confirm permanent deletion.');
      return;
    }
    setDeleting(true);
    try {
      await api.deleteAccount(delPassword);
      clearToken();
      if (onAccountDeleted) {
        onAccountDeleted();
      } else {
        window.location.reload();
      }
    } catch (ex: any) {
      setDelErr(ex.message || 'Unable to delete account.');
    } finally {
      setDeleting(false);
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
        {/* Left Column: Workspace Preferences */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4 h-fit">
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
                <div className="text-[11px] text-slate-400">Auto-refreshes balances every 5s</div>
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

          {/* Single-line collapsible Delete Account trigger */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                setShowDeleteBox((prev) => !prev);
                setDelErr('');
              }}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Trash2 className="w-3.5 h-3.5" /> Delete Account
              </span>
              {showDeleteBox ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>

            {showDeleteBox && (
              <form
                onSubmit={handleDeleteAccount}
                className="mt-2.5 p-3.5 rounded-xl bg-rose-500/5 border border-rose-500/25 space-y-3"
              >
                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                  Permanent deletion is only allowed once all group balances are settled to <b>₹0.00</b> and no UPI settlements are pending verification. Enter your password to permanently remove your profile.
                </p>

                <div className="relative">
                  <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={delPassword}
                    onChange={(e) => setDelPassword(e.target.value)}
                    placeholder="Confirm password"
                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                  />
                </div>

                {delErr && (
                  <div className="text-[11px] text-rose-500 bg-rose-500/10 border border-rose-500/30 p-2 rounded-lg flex items-start gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{delErr}</span>
                  </div>
                )}

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowDeleteBox(false);
                      setDelPassword('');
                      setDelErr('');
                    }}
                    className="px-3 py-1.5 rounded-lg text-[11px] font-semibold text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={deleting}
                    className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" /> {deleting ? 'Verifying...' : 'Confirm Delete'}
                  </button>
                </div>
              </form>
            )}
          </div>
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
            <div className="text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 p-2.5 rounded-xl flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" /> {tktMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={sending}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-105 disabled:opacity-60 text-white text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" /> {sending ? 'Sending...' : 'Send Support Ticket'}
          </button>
        </form>
      </div>
    </div>
  );
}
