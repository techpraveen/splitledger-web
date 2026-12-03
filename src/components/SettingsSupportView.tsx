import { useState } from 'react';
import { Lock, LifeBuoy, Send, CheckCircle2, Mail, Shield } from 'lucide-react';
import { type UserProfile } from '../data/mockSplitLedger';
import { api } from '../api/splitledgerApi';

export function SettingsSupportView({ user }: { user: UserProfile }) {
  const [cur, setCur] = useState(''); const [pwd, setPwd] = useState(''); const [cnf, setCnf] = useState('');
  const [pwdMsg, setPwdMsg] = useState('');
  const [cat, setCat] = useState<'COMPLAINT' | 'FEEDBACK' | 'OTHER'>('COMPLAINT');
  const [sub, setSub] = useState(''); const [desc, setDesc] = useState(''); const [tktMsg, setTktMsg] = useState('');

  const savePwd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwd !== cnf) return setPwdMsg('Passwords do not match.');
    try {
      await api.changePassword({ currentPassword: cur, newPassword: pwd });
      setCur(''); setPwd(''); setCnf(''); setPwdMsg('Password updated successfully.');
    } catch (ex: any) { setPwdMsg(ex.message || 'Failed to update password.'); }
  };
  const sendTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.sendSupport({ category: cat, subject: sub, description: desc });
      setSub(''); setDesc(''); setTktMsg(`Ticket (${cat}) emailed to support@splitledger.in.`);
    } catch (ex: any) { setTktMsg(ex.message || 'Failed to send ticket.'); }
  };
  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-wrap items-center justify-between gap-4">
        <div><span className="text-xs font-semibold uppercase text-emerald-600 dark:text-emerald-400">Verified Profile</span><h2 className="text-xl font-bold">{user.fullName}</h2><p className="text-sm text-slate-500">{user.email}</p></div>
        <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"><Shield className="w-4 h-4 text-emerald-400" /><div><div className="text-slate-400">Primary UPI</div><div className="font-mono font-semibold text-emerald-300">{user.upiId}</div></div></div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={savePwd} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-3">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800 font-bold"><Lock className="w-4 h-4 text-emerald-500" /> Change Password</div>
          <input type="password" required value={cur} onChange={(e) => setCur(e.target.value)} placeholder="Current Password" className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm" />
          <input type="password" required minLength={8} value={pwd} onChange={(e) => setPwd(e.target.value)} placeholder="New Password (8+ chars)" className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm" />
          <input type="password" required minLength={8} value={cnf} onChange={(e) => setCnf(e.target.value)} placeholder="Confirm Password" className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm" />
          {pwdMsg && <div className="text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 p-2 rounded-xl flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4" /> {pwdMsg}</div>}
          <button type="submit" className="w-full py-2.5 rounded-xl bg-slate-900 dark:bg-slate-800 text-white font-semibold text-sm cursor-pointer">Update Password</button>
        </form>
        <form onSubmit={sendTicket} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800"><span className="flex items-center gap-2 font-bold"><LifeBuoy className="w-4 h-4 text-emerald-500" /> Support</span><span className="text-[11px] font-mono text-slate-500 flex items-center gap-1"><Mail className="w-3 h-3" /> support@splitledger.in</span></div>
          <div className="grid grid-cols-3 gap-2">
            {([['COMPLAINT', 'Complaint'], ['FEEDBACK', 'Feedback'], ['OTHER', 'Other Issues']] as const).map(([id, lbl]) => (
              <button key={id} type="button" onClick={() => setCat(id)} className={`py-2 rounded-xl text-xs font-semibold border cursor-pointer ${cat === id ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800'}`}>{lbl}</button>
            ))}
          </div>
          <input required value={sub} onChange={(e) => setSub(e.target.value)} placeholder="Subject" className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm" />
          <textarea required rows={3} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Describe your request..." className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm" />
          {tktMsg && <div className="text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 p-2 rounded-xl flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4" /> {tktMsg}</div>}
          <button type="submit" className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"><Send className="w-4 h-4" /> Send to Support</button>
        </form>
      </div>
    </div>
  );
}
