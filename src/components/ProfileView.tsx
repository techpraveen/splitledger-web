import { useState, useEffect, useRef } from 'react';
import {
  UserCircle,
  Mail,
  Wallet,
  KeyRound,
  Clock,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Save,
  Send,
  Pencil,
  X,
  ShieldCheck,
  Camera,
} from 'lucide-react';
import { api } from '../api/splitledgerApi';

const OTP_TTL_SECONDS = 120;

export function ProfileView({
  user,
  onProfileUpdated,
}: {
  user: { id: string; fullName: string; email: string; upiId: string; avatarUrl?: string | null };
  onProfileUpdated: () => Promise<void> | void;
}) {
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [fullName, setFullName] = useState(user.fullName || '');
  const [upiId, setUpiId] = useState(user.upiId || '');
  const [avatarUrl, setAvatarUrl] = useState<string>(user.avatarUrl || '');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  const compressAvatar = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const img = new Image();
      const reader = new FileReader();
      reader.onload = () => {
        img.onload = () => {
          const size = 256;
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          if (!ctx) return reject(new Error('Canvas unavailable'));
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        };
        img.onerror = () => reject(new Error('Invalid image file'));
        img.src = reader.result as string;
      };
      reader.onerror = () => reject(new Error('Could not read selected file'));
      reader.readAsDataURL(file);
    });

  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setProfileErr('');
    setUploadingAvatar(true);
    try {
      const compressed = await compressAvatar(file);
      setAvatarUrl(compressed);
    } catch (ex: any) {
      setProfileErr(ex.message || 'Could not process selected photo');
    } finally {
      setUploadingAvatar(false);
    }
  };
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');

  const [isChangingPassword, setIsChangingPassword] = useState(false);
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
    setAvatarUrl(user.avatarUrl || '');
  }, [user.fullName, user.upiId, user.avatarUrl]);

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

  const initials = (user.fullName || 'U')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  const startEditingProfile = () => {
    setFullName(user.fullName || '');
    setUpiId(user.upiId || '');
    setAvatarUrl(user.avatarUrl || '');
    setProfileErr('');
    setProfileMsg('');
    setIsEditingProfile(true);
  };

  const cancelEditingProfile = () => {
    setFullName(user.fullName || '');
    setUpiId(user.upiId || '');
    setAvatarUrl(user.avatarUrl || '');
    setProfileErr('');
    setIsEditingProfile(false);
  };

  const savePersonalInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileErr('');
    setProfileMsg('');
    setSavingProfile(true);
    try {
      await api.updateProfile({ fullName: fullName.trim(), upiId: upiId.trim(), avatarUrl: avatarUrl || null });
      await onProfileUpdated();
      setIsEditingProfile(false);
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

  const cancelPasswordChange = () => {
    setIsChangingPassword(false);
    setOtpSent(false);
    setOtp('');
    setNewPassword('');
    setShowPassword(false);
    setSecondsLeft(0);
    setPwdErr('');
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
      setShowPassword(false);
      setOtpSent(false);
      setIsChangingPassword(false);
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
      {/* Top Profile Header Bar with Separate Edit Option */}
      <div className="bg-white dark:bg-slate-900 p-4 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white font-extrabold text-base flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
            {(isEditingProfile ? avatarUrl : user.avatarUrl) ? (
              <img
                src={(isEditingProfile ? avatarUrl : user.avatarUrl) || ''}
                alt={user.fullName}
                className="w-full h-full object-cover"
              />
            ) : (
              initials || <UserCircle className="w-6 h-6" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-extrabold truncate">{user.fullName}</h2>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-semibold">
                <ShieldCheck className="w-3 h-3" /> Verified
              </span>
            </div>
            <p className="text-xs text-slate-400 truncate">{user.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {!isEditingProfile ? (
            <button
              type="button"
              onClick={startEditingProfile}
              className="w-full sm:w-auto justify-center inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" /> Edit Profile
            </button>
          ) : (
            <button
              type="button"
              onClick={cancelEditingProfile}
              className="w-full sm:w-auto justify-center inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold cursor-pointer"
            >
              <X className="w-3.5 h-3.5" /> Cancel Edit
            </button>
          )}
        </div>
      </div>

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

      {/* Personal Info: Clean Read-Only View OR Edit Form */}
      {!isEditingProfile ? (
        <div className="bg-white dark:bg-slate-900 p-4 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="text-xs font-bold uppercase text-slate-500 tracking-wider">Personal & UPI Details</div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800">
              <div className="text-[11px] font-semibold text-slate-400 uppercase">Full Name</div>
              <div className="text-sm font-bold mt-1 truncate">{user.fullName}</div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800">
              <div className="text-[11px] font-semibold text-slate-400 uppercase flex items-center gap-1">
                <Wallet className="w-3 h-3 text-emerald-500" /> Default UPI ID
              </div>
              <div className="text-sm font-mono font-bold text-emerald-600 dark:text-emerald-400 mt-1 truncate">
                {user.upiId || 'Not set'}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800">
              <div className="text-[11px] font-semibold text-slate-400 uppercase flex items-center gap-1">
                <Mail className="w-3 h-3 text-slate-400" /> Email Address
              </div>
              <div className="text-sm font-medium mt-1 truncate">{user.email}</div>
            </div>
          </div>
        </div>
      ) : (
        <form
          onSubmit={savePersonalInfo}
          className="bg-white dark:bg-slate-900 p-4 sm:p-6 rounded-2xl border border-emerald-500/40 space-y-4"
        >
          <div className="text-xs font-bold uppercase text-emerald-600 dark:text-emerald-400 tracking-wider">
            Edit Personal & UPI Details
          </div>

          <div className="flex items-center gap-4 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800">
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarFileChange}
              className="hidden"
            />
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white font-extrabold text-base flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
              {avatarUrl ? (
                <img src={avatarUrl} alt={user.fullName} className="w-full h-full object-cover" />
              ) : (
                initials || <UserCircle className="w-6 h-6" />
              )}
            </div>
            <div className="flex-1 min-w-0 space-y-1.5">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">Profile Photo</div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={uploadingAvatar}
                  onClick={() => avatarInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" /> {avatarUrl ? 'Change Photo' : 'Upload Photo'}
                </button>
                {avatarUrl && (
                  <button
                    type="button"
                    onClick={() => setAvatarUrl('')}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" /> Remove
                  </button>
                )}
              </div>
            </div>
          </div>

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
              <Mail className="w-3.5 h-3.5 text-slate-400" /> Registered Email (Read-only)
            </label>
            <input
              disabled
              value={user.email}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950/60 text-slate-500 text-sm cursor-not-allowed"
            />
          </div>

          <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2">
            <button
              type="button"
              onClick={cancelEditingProfile}
              className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" /> {savingProfile ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      )}

      {/* Password & Security Section (Responsive on Mobile & Desktop) */}
      <div className="bg-white dark:bg-slate-900 p-4 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-bold uppercase text-slate-500 tracking-wider flex items-center gap-1.5">
              <KeyRound className="w-4 h-4 text-emerald-500 shrink-0" /> Password & Security
            </div>
            <p className="text-xs text-slate-400 mt-1 break-words">
              Update your account password using a 6-digit OTP sent to <b>{user.email}</b>.
            </p>
          </div>

          {!isChangingPassword ? (
            <button
              type="button"
              onClick={() => {
                setPwdErr('');
                setPwdMsg('');
                setIsChangingPassword(true);
              }}
              className="w-full sm:w-auto justify-center inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:border-emerald-500 text-xs font-semibold shrink-0 cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5 text-emerald-500" /> Change Password
            </button>
          ) : (
            <button
              type="button"
              onClick={cancelPasswordChange}
              className="w-full sm:w-auto justify-center inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" /> Close
            </button>
          )}
        </div>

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

        {isChangingPassword && !otpSent && (
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-xs text-slate-500">Step 1: Request a 6-digit verification code.</span>
            <button
              type="button"
              disabled={pwdLoading}
              onClick={sendPasswordOtp}
              className="w-full sm:w-auto justify-center inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-emerald-600 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" /> {pwdLoading ? 'Sending...' : 'Send OTP to Email'}
            </button>
          </div>
        )}

        {isChangingPassword && otpSent && (
          <form onSubmit={submitPasswordUpdate} className="space-y-3.5 pt-3 border-t border-slate-100 dark:border-slate-800">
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

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-3 text-xs">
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
                className="w-full sm:w-auto justify-center inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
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
