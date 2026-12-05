import { useState } from 'react';
import { MessageCircle, Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';

export interface SimplifiedTransfer {
  fromUserId: string;
  toUserId: string;
  amount: number;
}

export interface GraphMember {
  userId: string;
  fullName: string;
  upiId?: string;
}

export function SimplifiedDebtGraph({
  groupName,
  members,
  transfers,
  currentUserId,
  memberName,
  onPayMember,
  onShareWhatsApp,
}: {
  groupName: string;
  members: GraphMember[];
  transfers: SimplifiedTransfer[];
  currentUserId: string;
  memberName: (uid: string) => string;
  onPayMember: (member: GraphMember, amount: number) => void;
  onShareWhatsApp: (fromUid: string, toUid: string, amount: number) => void;
}) {
  const [selectedIdx, setSelectedIdx] = useState<number>(0);

  const totalDebt = transfers.reduce((acc, t) => acc + Number(t.amount || 0), 0);
  const myDebts = transfers.filter((t) => t.fromUserId === currentUserId);

  const participantIds = new Set<string>();
  transfers.forEach((t) => {
    participantIds.add(t.fromUserId);
    participantIds.add(t.toUserId);
  });
  members.forEach((m) => participantIds.add(m.userId));

  const nodes = Array.from(participantIds).map((uid) => {
    const found = members.find((m) => m.userId === uid);
    return {
      userId: uid,
      fullName: found?.fullName || memberName(uid),
      upiId: found?.upiId,
    };
  });

  const cx = 175;
  const cy = 128;
  const radius = nodes.length <= 2 ? 82 : 90;
  const nodeRadius = 22;

  const coords = new Map<string, { x: number; y: number }>();
  nodes.forEach((n, i) => {
    const angle = -Math.PI / 2 + (2 * Math.PI * i) / Math.max(nodes.length, 1);
    coords.set(n.userId, {
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
    });
  });

  const getInitials = (name: string) =>
    name
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('') || '?';

  return (
    <div className="mb-5 rounded-2xl bg-gradient-to-b from-emerald-50/80 via-white to-slate-50/90 dark:from-[#071E17] dark:via-slate-900 dark:to-slate-950 text-slate-900 dark:text-slate-100 border border-emerald-200 dark:border-emerald-500/30 shadow-sm overflow-hidden transition-colors">
      {/* Top Title & Summary Header */}
      <div className="px-3.5 sm:px-5 pt-3.5 pb-2.5 border-b border-emerald-200/70 dark:border-slate-800 flex items-start sm:items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 shrink-0" /> Debt Simplification
          </div>
          <div className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
            <span className="font-bold text-slate-900 dark:text-white">{groupName}</span> • Total:{' '}
            <span className="font-bold text-slate-900 dark:text-white">
              ₹{totalDebt.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
            </span>{' '}
            •{' '}
            <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
              {transfers.length} transfer{transfers.length === 1 ? '' : 's'}
            </span>
          </div>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider shrink-0">
          Min-Cash-Flow
        </span>
      </div>

      {/* Theme-Aware Radial Circular Network Graph */}
      <div className="px-2 py-1">
        <svg viewBox="0 0 350 262" className="w-full max-w-[360px] mx-auto block select-none">
          <defs>
            <radialGradient id="sl-inline-center-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
            </radialGradient>
            <marker
              id="sl-inline-arrow-active"
              markerWidth="8"
              markerHeight="8"
              refX="6.5"
              refY="4"
              orient="auto"
            >
              <path d="M0,1 L7,4 L0,7 Z" fill="#10B981" />
            </marker>
            <marker
              id="sl-inline-arrow-dim"
              markerWidth="7"
              markerHeight="7"
              refX="6"
              refY="3.5"
              orient="auto"
            >
              <path d="M0,1 L6,3.5 L0,6 Z" fill="#94A3B8" />
            </marker>
          </defs>

          <circle cx={cx} cy={cy} r={radius + 18} fill="url(#sl-inline-center-glow)" />
          <circle
            cx={cx}
            cy={cy}
            r={radius}
            fill="none"
            className="stroke-slate-300 dark:stroke-slate-800"
            strokeWidth="1.2"
            strokeDasharray="3 4"
          />

          {/* Curved Directional Transfer Arrows */}
          {transfers.map((t, idx) => {
            const p1 = coords.get(t.fromUserId);
            const p2 = coords.get(t.toUserId);
            if (!p1 || !p2) return null;

            const dx = p2.x - p1.x;
            const dy = p2.y - p1.y;
            const dist = Math.hypot(dx, dy) || 1;
            const ux = dx / dist;
            const uy = dy / dist;

            const startX = p1.x + ux * (nodeRadius + 4);
            const startY = p1.y + uy * (nodeRadius + 4);
            const endX = p2.x - ux * (nodeRadius + 8);
            const endY = p2.y - uy * (nodeRadius + 8);

            const nx = -uy;
            const ny = ux;
            const curveOffset = nodes.length === 2 ? 22 : 16;
            const ctrlX = (startX + endX) / 2 + nx * curveOffset;
            const ctrlY = (startY + endY) / 2 + ny * curveOffset;

            const labelX = 0.25 * startX + 0.5 * ctrlX + 0.25 * endX;
            const labelY = 0.25 * startY + 0.5 * ctrlY + 0.25 * endY;

            const isSelected = idx === selectedIdx;
            const amtText = `₹${Number(t.amount).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
            const pillW = Math.max(50, amtText.length * 7 + 14);

            return (
              <g
                key={`${t.fromUserId}-${t.toUserId}-${idx}`}
                onClick={() => setSelectedIdx(idx)}
                className="cursor-pointer"
              >
                <path
                  d={`M ${startX.toFixed(1)} ${startY.toFixed(1)} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${endX.toFixed(1)} ${endY.toFixed(1)}`}
                  fill="none"
                  stroke={isSelected ? '#10B981' : '#94A3B8'}
                  strokeWidth={isSelected ? 2.6 : 1.5}
                  strokeOpacity={isSelected ? 1 : 0.7}
                  markerEnd={isSelected ? 'url(#sl-inline-arrow-active)' : 'url(#sl-inline-arrow-dim)'}
                />
                <rect
                  x={labelX - pillW / 2}
                  y={labelY - 9}
                  width={pillW}
                  height={18}
                  rx={9}
                  className={
                    isSelected
                      ? 'fill-emerald-50 dark:fill-slate-950 stroke-emerald-500'
                      : 'fill-white dark:fill-slate-950 stroke-slate-300 dark:stroke-slate-700'
                  }
                  strokeWidth={isSelected ? 1.4 : 1}
                />
                <text
                  x={labelX}
                  y={labelY + 3.5}
                  textAnchor="middle"
                  className={
                    isSelected
                      ? 'fill-emerald-700 dark:fill-emerald-400'
                      : 'fill-slate-600 dark:fill-slate-400'
                  }
                  fontSize="10"
                  fontWeight="700"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                >
                  {amtText}
                </text>
              </g>
            );
          })}

          {/* Member Avatar Nodes */}
          {nodes.map((n) => {
            const pos = coords.get(n.userId);
            if (!pos) return null;
            const isReceiver = transfers.some((t) => t.toUserId === n.userId);
            const isActiveNode =
              transfers[selectedIdx]?.fromUserId === n.userId ||
              transfers[selectedIdx]?.toUserId === n.userId;
            const label = n.userId === currentUserId ? 'You' : n.fullName.split(' ')[0];

            return (
              <g key={n.userId}>
                {isReceiver && (
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={nodeRadius + 4}
                    fill="none"
                    stroke="#10B981"
                    strokeOpacity="0.28"
                    strokeWidth="2.5"
                  />
                )}
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={nodeRadius}
                  className="fill-white dark:fill-slate-900"
                  stroke={isReceiver || isActiveNode ? '#10B981' : '#94A3B8'}
                  strokeWidth={isReceiver || isActiveNode ? 2.4 : 1.6}
                />
                <text
                  x={pos.x}
                  y={pos.y + 4}
                  textAnchor="middle"
                  className="fill-slate-900 dark:fill-slate-100"
                  fontSize="11.5"
                  fontWeight="800"
                >
                  {getInitials(n.fullName)}
                </text>
                <text
                  x={pos.x}
                  y={pos.y + nodeRadius + 14}
                  textAnchor="middle"
                  className="fill-slate-700 dark:fill-slate-200"
                  fontSize="11"
                  fontWeight="700"
                >
                  {label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Simplified Settlements Sheet — Synced Light & Dark Theme */}
      <div className="rounded-t-2xl bg-slate-50/90 dark:bg-slate-950/90 border-t border-slate-200 dark:border-slate-800 px-3.5 sm:px-5 pt-3.5 pb-4 space-y-2.5">
        <div className="w-8 h-1 rounded-full bg-slate-300 dark:bg-slate-700 mx-auto -mt-0.5" />
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
              Simplified Settlements
            </h3>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              UPI SETTLEMENTS
            </div>
          </div>
          <span className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[10px] font-extrabold tracking-wider text-slate-600 dark:text-slate-300">
            UPI▸
          </span>
        </div>

        <div className="space-y-2">
          {transfers.map((t, idx) => {
            const payerName = t.fromUserId === currentUserId ? 'You' : memberName(t.fromUserId);
            const payeeName = t.toUserId === currentUserId ? 'You' : memberName(t.toUserId);
            const payeeMember = members.find((m) => m.userId === t.toUserId);
            const isSelected = idx === selectedIdx;

            return (
              <div
                key={`${t.fromUserId}-${t.toUserId}-${idx}`}
                onClick={() => setSelectedIdx(idx)}
                className={`p-3 rounded-2xl border transition cursor-pointer flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 ${
                  isSelected
                    ? 'bg-white dark:bg-slate-900 border-emerald-500/60 shadow-xs'
                    : 'bg-white/75 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 hover:border-emerald-400/50'
                }`}
              >
                {/* Row 1: Overlapping Pair Avatars + Full Payer/Payee Label */}
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex -space-x-2 shrink-0">
                    <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 border-2 border-white dark:border-slate-900 flex items-center justify-center text-[11px] font-extrabold text-slate-700 dark:text-slate-200">
                      {getInitials(memberName(t.fromUserId))}
                    </div>
                    <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-950 border-2 border-emerald-500/60 flex items-center justify-center text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300">
                      {getInitials(memberName(t.toUserId))}
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs text-slate-600 dark:text-slate-300 truncate">
                      <span className="font-extrabold text-slate-900 dark:text-white">{payerName}</span>{' '}
                      <span className="text-slate-400">owes</span>{' '}
                      <span className="font-extrabold text-emerald-600 dark:text-emerald-400">{payeeName}</span>
                    </div>
                    {payeeMember?.upiId && (
                      <div className="text-[10px] font-mono text-slate-400 truncate">
                        {payeeMember.upiId}
                      </div>
                    )}
                  </div>
                </div>

                {/* Row 2 on Mobile (Right Side on Desktop): Amount + Action Button */}
                <div
                  className="flex items-center justify-between sm:justify-end gap-2.5 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800/80 shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-baseline gap-1.5 sm:block sm:text-right">
                    <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                      ₹{Number(t.amount).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                    </div>
                    <div className="text-[9px] font-bold tracking-wider text-amber-600 dark:text-amber-400">
                      UPI▸
                    </div>
                  </div>

                  {t.fromUserId === currentUserId && payeeMember ? (
                    <button
                      type="button"
                      onClick={() => onPayMember(payeeMember, t.amount)}
                      className="px-4 py-2 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-105 text-white font-extrabold text-xs transition cursor-pointer shadow-xs"
                    >
                      Settle via UPI
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onShareWhatsApp(t.fromUserId, t.toUserId, t.amount)}
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 font-bold text-xs transition cursor-pointer"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> Send UPI Link
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Primary Bottom CTA */}
        <button
          type="button"
          onClick={() => {
            if (myDebts.length > 0) {
              const first = myDebts[0];
              const target = members.find((m) => m.userId === first.toUserId);
              if (target) {
                onPayMember(target, first.amount);
                return;
              }
            }
            if (transfers[0]) {
              onShareWhatsApp(transfers[0].fromUserId, transfers[0].toUserId, transfers[0].amount);
            }
          }}
          className="w-full py-2.5 sm:py-3 px-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-105 text-white transition cursor-pointer shadow-sm flex flex-col items-center justify-center"
        >
          <span className="text-xs sm:text-sm font-extrabold flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            {myDebts.length > 0 ? 'Settle All My Debts' : 'Settle All Debts'}
          </span>
          <span className="text-[10px] sm:text-[11px] font-medium text-emerald-100 flex items-center gap-1">
            Confirm &amp; Send UPI Links <ArrowRight className="w-3 h-3" />
          </span>
        </button>
      </div>
    </div>
  );
}
