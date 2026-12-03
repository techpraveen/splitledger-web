import { useState, useEffect } from 'react';
import { ShieldCheck, ArrowRight, Sparkles, AlertCircle, Clock, RotateCcw } from 'lucide-react';
import { SplitLedgerLogo } from './SplitLedgerLogo';
import { ThemeToggle } from './ThemeToggle';
import { api, setToken } from '../api/splitledgerApi';

const OTP_TTL_SECONDS = 300;

export function AuthScreen({ onAuthenticated, dark, onToggleDark }: {
  onAuthenticated: () => void; dark: boolean; onToggleDark: () => void;
}) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [step, setStep] = useState<'form' | 'otp'>('form');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [upiId, setUpiId] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (step !== 'otp' || secondsLeft <= 0) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [step, secondsLeft]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleResendOtp = async () => {
    setErr('');
    setLoading(true);
    try {
      await api.register({ fullName, email, password, upiId });
      setOtp('');
      setSecondsLeft(OTP_TTL_SECONDS);
    } catch (ex: any) {
      setErr(ex.message || 'Could not resend OTP');
    } finally {
      setLoading(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setLoading(true);
    try {
      if (mode === 'register' && step === 'form') {
        await api.register({ fullName, email, password, upiId });
        setStep('otp');
        setSecondsLeft(OTP_TTL_SECONDS);
      } else if (mode === 'register' && step === 'otp') {
        const res = await api.verifyOtp({ email, otp });
        const tok = (res as any)?.accessToken || (res as any)?.access_token || (res as any)?.token;
        if (tok) setToken(tok);
        onAuthenticated();
      } else {
        const res = await api.login({ email, password });
        const tok = (res as any)?.accessToken || (res as any)?.access_token || (res as any)?.token;
        if (tok) setToken(tok);
        onAuthenticated();
      }
    } catch (ex: any) {
      setErr(ex.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#090D16] text-slate-900 dark:text-slate-100 flex flex-col lg:flex-row">
      {/* Top Logo Bar on Mobile (order-1), Left Hero Column on Desktop (lg:order-1) */}
      <div className="order-1 lg:w-1/2 px-5 py-4 lg:p-16 flex flex-col justify-between bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950/80 text-white border-b lg:border-b-0 lg:border-r border-slate-800/80">
        <div className="flex items-center justify-between">
          <SplitLedgerLogo size="md" forceLight />
          <div className="lg:hidden">
            <ThemeToggle dark={dark} onToggle={onToggleDark} />
          </div>
        </div>

        {/* Desktop Hero Content */}
        <div className="hidden lg:block my-12 max-w-lg">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-semibold mb-5">
            <Sparkles className="w-3.5 h-3.5" /> Event-Driven Group Ledger & Direct UPI
          </div>
          <h1 className="text-3xl lg:text-5xl font-extrabold tracking-tight leading-tight">
            Split cleanly. <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">Settle directly via UPI.</span>
          </h1>
          <p className="text-slate-400 mt-4 text-sm leading-relaxed">
            Zero wallet custody, instant <code className="text-emerald-300">upi://pay</code> QR links, UTR verification, and real-time balance reconciliation.
          </p>
        </div>

        <div className="hidden lg:flex items-center gap-2 text-xs text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-400" /> RS256 JWT Security • OTP Verified • Zero Custody
        </div>
      </div>

      {/* Sign In / Create Account Card: Immediately after logo on Mobile (order-2) */}
      <div className="order-2 lg:w-1/2 flex flex-col items-center justify-center px-4 py-6 sm:p-8 lg:p-16">
        <div className="hidden lg:flex w-full max-w-md justify-end mb-4">
          <ThemeToggle dark={dark} onToggle={onToggleDark} />
        </div>
        <div className="w-full max-w-md bg-white dark:bg-slate-900/95 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
          <div className="flex rounded-xl bg-slate-100 dark:bg-slate-950 p-1 mb-5 border border-slate-200/60 dark:border-slate-800">
            {(['login', 'register'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => { setMode(m); setStep('form'); setSecondsLeft(0); setErr(''); }}
                className={`flex-1 py-2 text-sm font-semibold rounded-lg transition cursor-pointer ${
                  mode === m ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs' : 'text-slate-500'
                }`}
              >
                {m === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>

          {err && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" /> {err}
            </div>
          )}

          <form onSubmit={submit} className="space-y-3.5">
            {step === 'form' ? (
              <>
                {mode === 'register' && (
                  <>
                    <input
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Full Name"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                    />
                    <input
                      required
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="UPI ID (name@okicici)"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono"
                    />
                  </>
                )}
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                />
              </>
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-slate-500">
                  Enter 6-digit OTP sent to <b>{email}</b>:
                </p>
                <input
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="w-full text-center tracking-[0.5em] font-mono text-2xl font-bold py-3 rounded-xl border border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/30"
                />
              </div>
            )}

            <button
              disabled={loading || (mode === 'register' && step === 'otp' && secondsLeft === 0)}
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading
                ? 'Please wait...'
                : mode === 'register' && step === 'form'
                  ? 'Send OTP'
                  : mode === 'register' && step === 'otp'
                    ? 'Submit OTP'
                    : 'Enter SplitLedger'}
              <ArrowRight className="w-4 h-4" />
            </button>

            {mode === 'register' && step === 'otp' && (
              <div className="pt-1 flex items-center justify-between text-xs">
                {secondsLeft > 0 ? (
                  <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                    <Clock className="w-3.5 h-3.5 text-emerald-500" />
                    OTP expires in <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">{formatTimer(secondsLeft)}</span>
                  </span>
                ) : (
                  <span className="text-rose-500 font-medium">OTP expired. Request a new code.</span>
                )}
                <button
                  type="button"
                  disabled={loading || secondsLeft > 0}
                  onClick={handleResendOtp}
                  className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400 disabled:text-slate-400 disabled:cursor-not-allowed cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Resend OTP
                </button>
              </div>
            )}
          </form>
        </div>
      </div>

      {/* Product & Security Details at the Bottom on Mobile (order-3) */}
      <div className="order-3 lg:hidden px-5 py-6 mt-auto bg-slate-950 text-white border-t border-slate-800/80 space-y-3">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[11px] font-semibold">
          <Sparkles className="w-3 h-3" /> Event-Driven Group Ledger & Direct UPI
        </div>
        <h2 className="text-xl font-extrabold tracking-tight leading-snug">
          Split cleanly. <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">Settle directly via UPI.</span>
        </h2>
        <p className="text-slate-400 text-xs leading-relaxed">
          Zero wallet custody, instant <code className="text-emerald-300">upi://pay</code> QR links, UTR verification, and real-time balance reconciliation.
        </p>
        <div className="pt-2 border-t border-slate-800/80 flex items-center gap-2 text-[11px] text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" /> RS256 JWT Security • OTP Verified • Zero Custody
        </div>
      </div>
    </div>
  );
}
