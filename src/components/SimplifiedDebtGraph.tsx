import { useState } from 'react';
import { MessageCircle, Sparkles, CheckCircle2 } from 'lucide-react';

export interface SimplifiedTransfer {
  fromUserId: string;
  toUserId: string;
  amount: number;
}

export interface GraphMember {
  userId: string;
  fullName: string;
  avatarUrl?: string | null;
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
      avatarUrl: found?.avatarUrl ?? null,
      upiId: found?.upiId,
    };
  });

  const cx = 175;
  const cy = 114;
  const radius = nodes.length <= 2 ? 74 : 80;
  const nodeRadius = 20;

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
    <div className="mb-4 rounded-2xl bg-gradient-to-b from-emerald-50/70 via-white to-slate-50/90 dark:from-[#071E17] dark:via-slate-900 dark:to-slate-950 text-slate-900 dark:text-slate-100 border border-emerald-200/80 dark:border-emerald-500/25 shadow-xs overflow-hidden transition-colors">
      {/* Compact Header */}
      <div className="px-3.5 py-2.5 border-b border-emerald-200/60 dark:border-slate-800 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
            <Sparkles className="w-3 h-3 shrink-0" /> Smart Simplify ({transfers.length} optimal)
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
            {groupName} • ₹{totalDebt.toLocaleString('en-IN', { maximumFractionDigits: 2 })} total
          </div>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-[9px] font-bold uppercase tracking-wider shrink-0">
          Min-Flow
        </span>
      </div>

      {/* Streamlined Circular Network Graph */}
      <div className="px-2 pt-1">
        <svg viewBox="0 0 350 232" className="w-full max-w-[330px] mx-auto block select-none">
          <defs>
            {nodes.filter((n) => n.avatarUrl).map((n) => (
              <clipPath key={n.userId} id={`sdg-node-clip-${n.userId}`}>
                <circle cx={coords.get(n.userId)?.x ?? 0} cy={coords.get(n.userId)?.y ?? 0} r={nodeRadius - 1} />
              </clipPath>
            ))}
          </defs>
          <defs>
            <radialGradient id="sl-inline-center-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
            </radialGradient>
            <marker
              id="sl-inline-arrow-active"
              markerWidth="7"
              markerHeight="7"
              refX="6"
              refY="3.5"
              orient="auto"
            >
              <path d="M0,1 L6.5,3.5 L0,6 Z" fill="#10B981" />
            </marker>
            <marker
              id="sl-inline-arrow-dim"
              markerWidth="6"
              markerHeight="6"
              refX="5.5"
              refY="3"
              orient="auto"
            >
              <path d="M0,1 L5.5,3 L0,5 Z" fill="#94A3B8" />
            </marker>
          </defs>

          <circle cx={cx} cy={cy} r={radius + 14} fill="url(#sl-inline-center-glow)" />
          <circle
            cx={cx}
            cy={cy}
            r={radius}
            fill="none"
            className="stroke-slate-300/80 dark:stroke-slate-800"
            strokeWidth="1"
            strokeDasharray="3 4"
          />

          {transfers.map((t, idx) => {
            const p1 = coords.get(t.fromUserId);
            const p2 = coords.get(t.toUserId);
            if (!p1 || !p2) return null;

            const dx = p2.x - p1.x;
            const dy = p2.y - p1.y;
            const dist = Math.hypot(dx, dy) || 1;
            const ux = dx / dist;
            const uy = dy / dist;

            const startX = p1.x + ux * (nodeRadius + 3);
            const startY = p1.y + uy * (nodeRadius + 3);
            const endX = p2.x - ux * (nodeRadius + 7);
            const endY = p2.y - uy * (nodeRadius + 7);

            const nx = -uy;
            const ny = ux;
            const curveOffset = nodes.length === 2 ? 20 : 14;
            const ctrlX = (startX + endX) / 2 + nx * curveOffset;
            const ctrlY = (startY + endY) / 2 + ny * curveOffset;

            const labelX = 0.25 * startX + 0.5 * ctrlX + 0.25 * endX;
            const labelY = 0.25 * startY + 0.5 * ctrlY + 0.25 * endY;

            const isSelected = idx === selectedIdx;
            const amtText = `₹${Number(t.amount).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
            const pillW = Math.max(46, amtText.length * 6.8 + 12);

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
                  strokeWidth={isSelected ? 2.4 : 1.4}
                  strokeOpacity={isSelected ? 1 : 0.65}
                  markerEnd={isSelected ? 'url(#sl-inline-arrow-active)' : 'url(#sl-inline-arrow-dim)'}
                />
                <rect
                  x={labelX - pillW / 2}
                  y={labelY - 8.5}
                  width={pillW}
                  height={17}
                  rx={8.5}
                  className={
                    isSelected
                      ? 'fill-emerald-50 dark:fill-slate-950 stroke-emerald-500'
                      : 'fill-white dark:fill-slate-950 stroke-slate-300 dark:stroke-slate-700'
                  }
                  strokeWidth={isSelected ? 1.3 : 1}
                />
                <text
                  x={labelX}
                  y={labelY + 3}
                  textAnchor="middle"
                  className={
                    isSelected
                      ? 'fill-emerald-700 dark:fill-emerald-400'
                      : 'fill-slate-600 dark:fill-slate-400'
                  }
                  fontSize="9.5"
                  fontWeight="700"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                >
                  {amtText}
                </text>
              </g>
            );
          })}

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
                    r={nodeRadius + 3.5}
                    fill="none"
                    stroke="#10B981"
                    strokeOpacity="0.25"
                    strokeWidth="2"
                  />
                )}
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={nodeRadius}
                  className="fill-white dark:fill-slate-900"
                  stroke={isReceiver || isActiveNode ? '#10B981' : '#94A3B8'}
                  strokeWidth={isReceiver || isActiveNode ? 2.2 : 1.5}
                />
                {n.avatarUrl ? (
                  <image
                    href={n.avatarUrl}
                    x={pos.x - (nodeRadius - 1)}
                    y={pos.y - (nodeRadius - 1)}
                    width={(nodeRadius - 1) * 2}
                    height={(nodeRadius - 1) * 2}
                    preserveAspectRatio="xMidYMid slice"
                    clipPath={`url(#sdg-node-clip-${n.userId})`}
                  />
                ) : (
                  <text
                    x={pos.x}
                    y={pos.y + 3.5}
                    textAnchor="middle"
                    className="fill-slate-900 dark:fill-slate-100"
                    fontSize="11"
                    fontWeight="800"
                  >
                    {getInitials(n.fullName)}
                  </text>
                )}
                <text
                  x={pos.x}
                  y={pos.y + nodeRadius + 13}
                  textAnchor="middle"
                  className="fill-slate-700 dark:fill-slate-200"
                  fontSize="10.5"
                  fontWeight="700"
                >
                  {label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Compact Single-Row Settlement List */}
      <div className="bg-slate-50/90 dark:bg-slate-950/80 border-t border-slate-200/80 dark:border-slate-800 px-3 py-2.5 space-y-2">
        {transfers.map((t, idx) => {
          const payerName = t.fromUserId === currentUserId ? 'You' : memberName(t.fromUserId).split(' ')[0];
          const payeeName = t.toUserId === currentUserId ? 'You' : memberName(t.toUserId).split(' ')[0];
          const payeeMember = members.find((m) => m.userId === t.toUserId);
          const isSelected = idx === selectedIdx;

          return (
            <div
              key={`${t.fromUserId}-${t.toUserId}-${idx}`}
              onClick={() => setSelectedIdx(idx)}
              className={`px-3 py-2 rounded-xl border transition cursor-pointer flex items-center justify-between gap-2 ${
                isSelected
                  ? 'bg-white dark:bg-slate-900 border-emerald-500/60 shadow-2xs'
                  : 'bg-white/70 dark:bg-slate-900/50 border-slate-200/80 dark:border-slate-800'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <div className="flex -space-x-1.5 shrink-0">
                  <span className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 border border-white dark:border-slate-900 flex items-center justify-center text-[9px] font-extrabold text-slate-700 dark:text-slate-200">
                    {getInitials(memberName(t.fromUserId))}
                  </span>
                  <span className="w-6 h-6 rounded-full bg-emerald-100 dark:bg-emerald-950 border border-emerald-500/50 flex items-center justify-center text-[9px] font-extrabold text-emerald-700 dark:text-emerald-300">
                    {getInitials(memberName(t.toUserId))}
                  </span>
                </div>
                <div className="min-w-0">
                  <div className="text-xs truncate">
                    <span className="font-bold text-slate-900 dark:text-white">{payerName}</span>
                    <span className="text-slate-400 mx-1">→</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">{payeeName}</span>
                    <span className="ml-1.5 font-extrabold text-slate-900 dark:text-white">
                      ₹{Number(t.amount).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                    </span>
                  </div>
                  {payeeMember?.upiId && (
                    <div className="text-[10px] font-mono text-slate-400 truncate">
                      {payeeMember.upiId}
                    </div>
                  )}
                </div>
              </div>

              <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
                {t.fromUserId === currentUserId && payeeMember ? (
                  <button
                    type="button"
                    onClick={() => onPayMember(payeeMember, t.amount)}
                    className="px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] transition cursor-pointer"
                  >
                    Settle UPI
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onShareWhatsApp(t.fromUserId, t.toUserId, t.amount)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-bold text-[11px] cursor-pointer"
                  >
                    <MessageCircle className="w-3 h-3" /> Link
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {transfers.length > 1 && (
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
            className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-105 text-white text-xs font-extrabold transition cursor-pointer flex items-center justify-center gap-1.5"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            {myDebts.length > 0 ? 'Settle All My Debts via UPI' : 'Send All UPI Settlement Links'}
          </button>
        )}
      </div>
    </div>
  );
}
