import { useState, useEffect, useRef } from 'react';
import { UserCircle, Mail, Wallet, KeyRound, Clock, RotateCcw, CheckCircle2, AlertCircle, Eye, EyeOff, Save, Send } from 'lucide-react';
import { api } from '../api/splitledgerApi';

const OTP_TTL_SECONDS = 300;

export function ProfileView({
  user,
  onProfileUpdated,
}: {
  user: { id: string; fullName: string; email: string; upiId: string };
  onProfileUpdated: () => Promise<void> | void;
}) {
  const [fullName, setFullName] = useState(user.fullName || '');
  const [upiId, setUpiId] = useState(user.upiId || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');

  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [pwdLoading, setPwdLoading] = useState(false);
  const [pwdMsg, setPwdMsg] = useState('');
  const [pwdErr, setPwdErr] = useState('');
  const pwdLockRef = useRef(false);

  useEffect(() => {
    setFullName(user.fullName || '');
    setUpiId(user.upiId || '');
  }, [user.fullName, user.upiId]);

  useEffect(() => {
    if (!otpSent || secondsLeft <= 0) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [otpSent, secondsLeft]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const savePersonalInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileErr('');
    setProfileMsg('');
    setSavingProfile(true);
    try {
      await api.updateProfile({ fullName: fullName.trim(), upiId: upiId.trim() });
      await onProfileUpdated();
      setProfileMsg('Profile details updated successfully.');
    } catch (ex: any) {
      setProfileErr(ex.message || 'Could not update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const sendPasswordOtp = async () => {
    if (pwdLockRef.current) return;
    pwdLockRef.current = true;
    setPwdErr('');
    setPwdMsg('');
    setPwdLoading(true);
    try {
      const res = await api.forgotPasswordInit({ email: user.email });
      setOtp('');
      setOtpSent(true);
      setSecondsLeft(OTP_TTL_SECONDS);
      setPwdMsg(res.message || `6-digit OTP sent to ${user.email}`);
    } catch (ex: any) {
      setPwdErr(ex.message || 'Could not send OTP');
    } finally {
      pwdLockRef.current = false;
      setPwdLoading(false);
    }
  };

  const submitPasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwdLockRef.current) return;
    pwdLockRef.current = true;
    setPwdErr('');
    setPwdMsg('');
    setPwdLoading(true);
    try {
      const res = await api.forgotPasswordReset({
        email: user.email,
        otp: otp.trim(),
        newPassword,
      });
      setOtp('');
      setNewPassword('');
      setOtpSent(false);
      setSecondsLeft(0);
      setPwdMsg(res.message || 'Password updated successfully.');
    } catch (ex: any) {
      setPwdErr(ex.message || 'Failed to update password');
    } finally {
      pwdLockRef.current = false;
      setPwdLoading(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="text-lg font-extrabold flex items-center gap-2">
          <UserCircle className="w-5 h-5 text-emerald-500" /> My Profile & Security
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Manage your display name, direct UPI receiving handle, and OTP-verified password.
        </p>
      </div>

      {/* Personal Info Card */}
      <form
        onSubmit={savePersonalInfo}
        className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4"
      >
        <div className="text-xs font-bold uppercase text-slate-500 tracking-wider">Personal & UPI Details</div>

        {profileErr && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" /> {profileErr}
          </div>
        )}
        {profileMsg && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" /> {profileMsg}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Full Name</label>
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
              <Wallet className="w-3.5 h-3.5 text-emerald-500" /> Default UPI ID
            </label>
            <input
              required
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              placeholder="name@okicici"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5 text-slate-400" /> Registered Email (Verified)
          </label>
          <input
            disabled
            value={user.email}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950/60 text-slate-500 text-sm cursor-not-allowed"
          />
        </div>

        <div className="pt-1 flex justify-end">
          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" /> {savingProfile ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>

      {/* Password Update with OTP Card */}
      <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="text-xs font-bold uppercase text-slate-500 tracking-wider flex items-center gap-1.5">
            <KeyRound className="w-4 h-4 text-emerald-500" /> Update Password via Email OTP
          </div>
          {!otpSent && (
            <button
              type="button"
              disabled={pwdLoading}
              onClick={sendPasswordOtp}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-emerald-600 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" /> {pwdLoading ? 'Sending...' : 'Send OTP to Email'}
            </button>
          )}
        </div>

        <p className="text-xs text-slate-400">
          For security, changing your password requires a 6-digit OTP sent to <b>{user.email}</b>.
        </p>

        {pwdErr && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" /> {pwdErr}
          </div>
        )}
        {pwdMsg && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" /> {pwdMsg}
          </div>
        )}

        {otpSent && (
          <form onSubmit={submitPasswordUpdate} className="space-y-3.5 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">6-Digit Email OTP</label>
                <input
                  name="profile-pwd-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="••••••"
                  className="w-full text-center tracking-[0.4em] font-mono text-lg font-bold py-2.5 rounded-xl border border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/30"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">New Password (min 8 chars)</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    minLength={8}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 px-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-3 text-xs">
                {secondsLeft > 0 ? (
                  <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                    <Clock className="w-3.5 h-3.5 text-emerald-500" />
                    OTP expires in <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">{formatTimer(secondsLeft)}</span>
                  </span>
                ) : (
                  <span className="text-rose-500 font-medium">OTP expired.</span>
                )}
                <button
                  type="button"
                  disabled={pwdLoading || secondsLeft > 0}
                  onClick={sendPasswordOtp}
                  className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400 disabled:text-slate-400 disabled:cursor-not-allowed cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Resend OTP
                </button>
              </div>

              <button
                type="submit"
                disabled={pwdLoading || secondsLeft === 0}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                <KeyRound className="w-4 h-4" /> {pwdLoading ? 'Updating...' : 'Verify OTP & Update Password'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
