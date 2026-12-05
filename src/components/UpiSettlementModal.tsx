import { useState } from 'react';
import { X, QrCode, ExternalLink, CheckCircle2, MessageCircle } from 'lucide-react';
import { type SettlementItem } from '../data/mockSplitLedger';

export function UpiSettlementModal({ settlement, onClose, onClaimUtr }: {
  settlement: SettlementItem; onClose: () => void; onClaimUtr: (id: string, utr: string) => void;
}) {
  const [utr, setUtr] = useState('');
  const upiUri = `upi://pay?pa=${encodeURIComponent(settlement.payeeUpiId)}&pn=${encodeURIComponent(settlement.payeeName)}&am=${settlement.amount.toFixed(2)}&cu=INR`;
  const waText = `Hi ${settlement.payeeName}, settling ₹${settlement.amount.toFixed(2)} on SplitLedger via UPI (${settlement.payeeUpiId}).\nPay link: ${upiUri}`;
  const waUrl = `https://wa.me/?text=${encodeURIComponent(waText)}`;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 font-bold"><QrCode className="w-5 h-5 text-emerald-500" /> Zero-Custody UPI Pay</div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"><X className="w-4 h-4" /></button>
        </div>
        <div className="my-4 text-center">
          <div className="text-xs font-semibold uppercase text-slate-400">Paying {settlement.payeeName}</div>
          <div className="text-3xl font-extrabold mt-1">₹{settlement.amount.toLocaleString('en-IN')}</div>
          <div className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 font-mono text-xs">{settlement.payeeUpiId}</div>
          <div className="mx-auto mt-4 w-36 h-36 rounded-2xl border-2 border-emerald-500/40 bg-white p-3 shadow-inner">
            <svg viewBox="0 0 100 100" className="w-full h-full fill-slate-900">
              <rect x="6" y="6" width="26" height="26" rx="4" fill="none" stroke="#0F172A" strokeWidth="6" /><rect x="14" y="14" width="10" height="10" />
              <rect x="68" y="6" width="26" height="26" rx="4" fill="none" stroke="#0F172A" strokeWidth="6" /><rect x="76" y="14" width="10" height="10" />
              <rect x="6" y="68" width="26" height="26" rx="4" fill="none" stroke="#0F172A" strokeWidth="6" /><rect x="14" y="76" width="10" height="10" />
              <rect x="40" y="40" width="20" height="20" rx="4" fill="#10B981" />
              <rect x="42" y="10" width="16" height="10" /><rect x="12" y="44" width="16" height="10" /><rect x="70" y="44" width="22" height="10" /><rect x="44" y="70" width="24" height="20" />
            </svg>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <a href={upiUri} className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-3.5 py-2 rounded-xl">
              Open UPI App <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a href={waUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 px-3.5 py-2 rounded-xl">
              <MessageCircle className="w-3.5 h-3.5" /> Share on WhatsApp
            </a>
          </div>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); if (utr.trim()) { onClaimUtr(settlement.id, utr.trim()); onClose(); } }} className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          <input required value={utr} onChange={(e) => setUtr(e.target.value)} placeholder="Enter 12-digit UPI UTR Reference" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-sm" />
          <button type="submit" className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer">
            <CheckCircle2 className="w-4 h-4" /> Submit UTR Claim
          </button>
        </form>
      </div>
    </div>
  );
}
