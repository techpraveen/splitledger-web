import { useState, useEffect, useCallback, useRef } from 'react';
import { LayoutDashboard, Users, ArrowLeftRight, Bell, Settings, Code2, LogOut, Plus, Check, X, QrCode, Copy, RefreshCw, Send, UserCircle, CheckCheck, Share2 , ChevronDown } from 'lucide-react';
import { SplitLedgerLogo } from './components/SplitLedgerLogo';
import { ThemeToggle } from './components/ThemeToggle';
import { AuthScreen } from './components/AuthScreen';
import { UpiSettlementModal } from './components/UpiSettlementModal';
import { SimplifiedDebtGraph } from './components/SimplifiedDebtGraph';
import { SettingsSupportView } from './components/SettingsSupportView';
import { ProfileView } from './components/ProfileView';
import { DeveloperReleaseView } from './components/DeveloperReleaseView';
import { INITIAL_USER, type UserProfile, type GroupItem, type ExpenseItem, type SettlementItem, type AppNotificationItem } from './data/mockSplitLedger';
import { api, getToken, clearToken } from './api/splitledgerApi';

export function App() {
  const [dark, setDark] = useState(() => localStorage.getItem('sl-theme') === 'dark');
  const [authed, setAuthed] = useState(() => Boolean(getToken()));
  const [user, setUser] = useState<UserProfile>(INITIAL_USER);
  const [tab, setTab] = useState<'dashboard' | 'settlements' | 'notifications' | 'profile' | 'settings' | 'developer'>('dashboard');
  const [groups, setGroups] = useState<GroupItem[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState('');
  const selectedGroupRef = useRef('');
  const loadSeqRef = useRef(0);
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [balances, setBalances] = useState<Record<string, number>>({});
  const [simplifiedDebts, setSimplifiedDebts] = useState<Array<{ fromUserId: string; toUserId: string; amount: number }>>([]);
  const [settlements, setSettlements] = useState<SettlementItem[]>([]);
  const [notifs, setNotifs] = useState<AppNotificationItem[]>([]);
  const [activePayStl, setActivePayStl] = useState<SettlementItem | null>(null);
  const expenseFormRef = useRef<HTMLFormElement | null>(null);
  const expTitleInputRef = useRef<HTMLInputElement | null>(null);

  const [expTitle, setExpTitle] = useState('');
  const [expAmt, setExpAmt] = useState('');
  const [splitMode, setSplitMode] = useState<'EQUAL' | 'TAG' | 'CUSTOM'>('EQUAL');
  const [taggedIds, setTaggedIds] = useState<string[]>([]);
  const [customAmts, setCustomAmts] = useState<Record<string, string>>({});

  const [stlPayeeId, setStlPayeeId] = useState('');
  const [stlAmount, setStlAmount] = useState('');

  const [newGroupName, setNewGroupName] = useState('');
  const [joinCode, setJoinCode] = useState(() => new URLSearchParams(window.location.search).get('join') || '');
  const [apiErr, setApiErr] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [showGroupSetup, setShowGroupSetup] = useState(() => Boolean(new URLSearchParams(window.location.search).get('join')));
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('sl-theme', dark ? 'dark' : 'light');
  }, [dark]);

  const loadGroupData = useCallback(async (gid: string) => {
    if (!gid) return;
    const seq = ++loadSeqRef.current;
    const [ex, bal, simp, grpStl, pendingStl] = await Promise.all([
      api.getExpenses(gid),
      api.getGroupBalances(gid).catch(() => []),
      api.getSimplifiedDebts(gid).catch(() => []),
      api.getGroupSettlements(gid).catch(() => []),
      api.getSettlements().catch(() => []),
    ]);
    if (seq !== loadSeqRef.current) return;
    setExpenses(ex || []);
    const bMap: Record<string, number> = {};
    (bal || []).forEach((b: any) => { bMap[b.userId] = Number(b.netBalance ?? 0); });
    setBalances(bMap);
    setSimplifiedDebts((simp || []).map((d: any) => ({ ...d, amount: Number(d.amount ?? 0) })));

    const merged = new Map<string, any>();
    [...(grpStl || []), ...(pendingStl || [])].forEach((item: any) => {
      if (item?.id) merged.set(item.id, { ...item, amount: Number(item.amount ?? 0) });
    });
    setSettlements(Array.from(merged.values()));
  }, []);

  const syncAll = useCallback(async (overrideGid?: string, silent = false) => {
    if (!getToken()) return;
    if (!silent) {
      setApiErr('');
      setSyncing(true);
    }
    try {
      const [me, gList, nList] = await Promise.all([
        api.me(), api.getGroups(), api.getNotifications(),
      ]);
      setUser(me);
      setGroups(gList || []);
      setNotifs(nList || []);
      const gid = overrideGid || selectedGroupRef.current || gList?.[0]?.id || '';
      if (gid) {
        selectedGroupRef.current = gid;
        setSelectedGroupId(gid);
        await loadGroupData(gid);
      } else {
        const pendingStl = await api.getSettlements().catch(() => []);
        setSettlements((pendingStl || []).map((s: any) => ({ ...s, amount: Number(s.amount ?? 0) })));
      }
    } catch (ex: any) {
      if (!silent) setApiErr(ex.message || 'Backend sync error');
    } finally {
      if (!silent) setSyncing(false);
    }
  }, [loadGroupData]);

  useEffect(() => {
    if (!authed) return;
    syncAll();

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        syncAll(undefined, true);
      }
    }, 5000);

    const onFocusOrVisible = () => {
      if (document.visibilityState === 'visible') {
        syncAll(undefined, true);
      }
    };

    window.addEventListener('focus', onFocusOrVisible);
    document.addEventListener('visibilitychange', onFocusOrVisible);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', onFocusOrVisible);
      document.removeEventListener('visibilitychange', onFocusOrVisible);
    };
  }, [authed, syncAll]);

  const selectGroup = async (gid: string) => {
    selectedGroupRef.current = gid;
    setSelectedGroupId(gid);
    setTaggedIds([]);
    setCustomAmts({});
    setStlPayeeId('');
    setStlAmount('');
    try { await loadGroupData(gid); } catch {}
  };

  // Resolves the group name & ID for a notification from payload fields, matching settlements, or known groups
  const resolveNotificationGroup = (n: any): { groupId?: string; groupName?: string } => {
    let groupId: string | undefined = n.groupId || n.group_id || n.targetGroupId || undefined;
    let groupName: string | undefined = n.groupName || n.group_name || undefined;

    if (!groupId && n.settlementId) {
      const matchedStl = settlements.find((s) => s.id === n.settlementId);
      if (matchedStl?.groupId) groupId = matchedStl.groupId;
      if (!groupName && matchedStl?.groupName) groupName = matchedStl.groupName;
    }

    if (!groupName && groupId) {
      groupName = groups.find((g) => g.id === groupId)?.name;
    }

    if (!groupId && groupName) {
      const matchedGrp = groups.find((g) => g.name.toLowerCase() === groupName!.toLowerCase());
      if (matchedGrp) groupId = matchedGrp.id;
    }

    if (!groupId && !groupName && groups.length > 0) {
      const text = `${n.title || ''} ${n.message || ''}`.toLowerCase();
      const byName = groups.find((g) => g.name && text.includes(g.name.toLowerCase()));
      if (byName) {
        groupId = byName.id;
        groupName = byName.name;
      }
    }

    return { groupId, groupName };
  };

  const handleNotificationClick = async (n: any) => {
    const { groupId } = resolveNotificationGroup(n);
    const isSettlementAlert = `${n.type || ''} ${n.title || ''}`.toLowerCase().includes('settlement');

    try {
      if (!n.read) {
        await api.markNotificationRead(n.id);
      }
      if (groupId) {
        setShowGroupSetup(false);
        selectedGroupRef.current = groupId;
        setSelectedGroupId(groupId);
        setTaggedIds([]);
        setCustomAmts({});
        setStlPayeeId('');
        setStlAmount('');
        await syncAll(groupId);
      } else {
        await syncAll();
      }
      if (groupId || isSettlementAlert) {
        setTab(isSettlementAlert ? 'settlements' : 'dashboard');
      }
    } catch (ex: any) {
      setApiErr(ex.message);
    }
  };

  // Auto-signout after 5 minutes of complete inactivity (scrolling, typing, clicks, or touches keep session active)
  useEffect(() => {
    if (!user?.id) return;

    const IDLE_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes
    const STORAGE_KEY = 'sl_last_activity_ts';
    let timerId: number | undefined;
    let lastThrottle = 0;

    const performAutoLogout = () => {
      localStorage.removeItem(STORAGE_KEY);
      logout();
    };

    const resetIdleTimer = (force = false) => {
      const now = Date.now();
      if (!force && now - lastThrottle < 1000) return;
      lastThrottle = now;
      localStorage.setItem(STORAGE_KEY, String(now));
      if (timerId !== undefined) window.clearTimeout(timerId);
      timerId = window.setTimeout(performAutoLogout, IDLE_TIMEOUT_MS);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        const lastTs = Number(localStorage.getItem(STORAGE_KEY) || 0);
        if (lastTs > 0 && Date.now() - lastTs >= IDLE_TIMEOUT_MS) {
          performAutoLogout();
        } else {
          resetIdleTimer(true);
        }
      }
    };

    const activityEvents: (keyof WindowEventMap)[] = [
      'scroll',
      'mousemove',
      'mousedown',
      'keydown',
      'touchstart',
      'touchmove',
      'wheel',
      'click',
    ];

    resetIdleTimer(true);
    activityEvents.forEach((evt) =>
      window.addEventListener(evt, () => resetIdleTimer(false), { passive: true, capture: true })
    );
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      if (timerId !== undefined) window.clearTimeout(timerId);
      activityEvents.forEach((evt) =>
        window.removeEventListener(evt, () => resetIdleTimer(false), { capture: true } as any)
      );
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [user?.id]);

  if (!authed) return <AuthScreen onAuthenticated={() => setAuthed(true)} dark={dark} onToggleDark={() => setDark(!dark)} />;

  const activeGroup = groups.find((g) => g.id === selectedGroupId) || groups[0];
  const members = activeGroup?.members || [];
  const otherMembers = members.filter((m) => m.userId !== user.id);
  const myNet = Number(balances[user.id] ?? 0);
  const owedToYou = myNet > 0 ? myNet : 0;
  const youOwe = myNet < 0 ? Math.abs(myNet) : 0;
  const unreadCount = notifs.filter((n) => !n.read).length;

  const memberName = (uid: string, fallback?: string) =>
    fallback || members.find((m) => m.userId === uid)?.fullName || (uid === user.id ? user.fullName : 'Member');

  const handleAddExpenseTrigger = (e?: any) => {
    if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
    const formEl =
      expenseFormRef.current ||
      document.getElementById('splitledger-add-expense-form');
    if (!formEl) return;

    const rect = formEl.getBoundingClientRect();
    const targetY = Math.max(0, window.scrollY + rect.top - 110);
    window.scrollTo({ top: targetY, behavior: 'smooth' });
    formEl.scrollIntoView({ behavior: 'smooth', block: 'center' });

    formEl.classList.add('ring-2', 'ring-emerald-500', 'rounded-2xl');
    window.setTimeout(() => {
      formEl.classList.remove('ring-2', 'ring-emerald-500', 'rounded-2xl');
    }, 1500);

    window.setTimeout(() => {
      const inputEl =
        expTitleInputRef.current ||
        (document.getElementById('splitledger-expense-title') as HTMLInputElement | null);
      inputEl?.focus({ preventScroll: true });
    }, 400);
  };

  const toggleTagMember = (uid: string) => {
    setTaggedIds((prev) => prev.includes(uid) ? prev.filter((id) => id !== uid) : [...prev, uid]);
  };

  const addExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(expAmt);
    if (!activeGroup || !expTitle.trim() || isNaN(amt) || amt <= 0) return;
    setApiErr('');

    try {
      const payload: any = {
        groupId: activeGroup.id,
        title: expTitle.trim(),
        category: 'FOOD',
        totalAmount: amt,
        currency: 'INR',
      };

      if (splitMode === 'EQUAL') {
        payload.equalSplitUserIds = members.map((m) => m.userId);
      } else if (splitMode === 'TAG') {
        if (taggedIds.length === 0) {
          setApiErr('Select at least one member to tag for this expense');
          return;
        }
        payload.equalSplitUserIds = taggedIds;
      } else {
        const customSplits = members
          .map((m) => ({ userId: m.userId, owedAmount: parseFloat(customAmts[m.userId] || '0') }))
          .filter((item) => !isNaN(item.owedAmount) && item.owedAmount > 0);
        if (customSplits.length === 0) {
          setApiErr('Enter at least one member share amount');
          return;
        }
        payload.customSplits = customSplits;
      }

      await api.createExpense(payload);
      setExpTitle('');
      setExpAmt('');
      setTaggedIds([]);
      setCustomAmts({});
      await syncAll();
    } catch (ex: any) {
      setApiErr(ex.message);
    }
  };


  const startSettlement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeGroup) return;
    const targetPayeeId = stlPayeeId || otherMembers[0]?.userId || '';
    const payee = members.find((m) => m.userId === targetPayeeId);
    const amt = parseFloat(stlAmount);
    if (!payee || isNaN(amt) || amt <= 0) {
      setApiErr('Select a payee and enter a valid ₹ amount');
      return;
    }
    setApiErr('');
    try {
      const created = await api.initiateSettlement({
        groupId: activeGroup.id,
        payeeId: payee.userId,
        payeeUpiId: payee.upiId || 'upi@bank',
        payeeName: payee.fullName,
        amount: amt,
        currency: 'INR',
      });
      setStlAmount('');
      await syncAll();
      if (created?.id) {
        setActivePayStl({
          ...created,
          amount: Number(created.amount ?? amt),
          payeeName: created.payeeName || payee.fullName,
          payeeUpiId: created.payeeUpiId || payee.upiId || 'upi@bank',
        });
      }
    } catch (ex: any) {
      setApiErr(ex.message);
    }
  };

  const shareDebtWhatsApp = (fromUid: string, toUid: string, amount: number) => {
    const payer = memberName(fromUid);
    const payeeMember = members.find((m) => m.userId === toUid);
    const payee = payeeMember?.fullName || memberName(toUid);
    const upi = payeeMember?.upiId || '';
    const upiLink = upi ? `upi://pay?pa=${encodeURIComponent(upi)}&pn=${encodeURIComponent(payee)}&am=${amount.toFixed(2)}&cu=INR` : '';
    const msg = `SplitLedger (${activeGroup?.name || 'Group'}): ${payer} owes ${payee} ₹${amount.toFixed(2)}${upi ? ` (UPI: ${upi})` : ''}.${upiLink ? `\nPay directly: ${upiLink}` : ''}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  const quickSettleMember = (m: any, defaultAmt: number) => {
    setStlPayeeId(m.userId);
    setStlAmount(defaultAmt > 0 ? defaultAmt.toFixed(2) : '');
    setTab('settlements');
  };

  const createGrp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;
    try {
      const g = await api.createGroup({ name: newGroupName.trim(), groupType: 'TRIP' });
      setNewGroupName('');
      setShowGroupSetup(false);
      if (g?.id) {
        selectedGroupRef.current = g.id;
        setSelectedGroupId(g.id);
      }
      await syncAll(g?.id);
    } catch (ex: any) { setApiErr(ex.message); }
  };

  const joinGrp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCode.trim()) return;
    try {
      const g = await api.joinGroup(joinCode.trim());
      setJoinCode('');
      setShowGroupSetup(false);
      if (window.location.search.includes('join=')) {
        window.history.replaceState({}, '', window.location.pathname);
      }
      if (g?.id) {
        selectedGroupRef.current = g.id;
        setSelectedGroupId(g.id);
      }
      await syncAll(g?.id);
    } catch (ex: any) { setApiErr(ex.message); }
  };

  const claimUtr = async (id: string, utr: string) => {
    try { await api.claimUtr(id, utr); await syncAll(); } catch (ex: any) { setApiErr(ex.message); }
  };
  const verifyStl = async (id: string, approved: boolean) => {
    try { await api.verifySettlement(id, approved, approved ? undefined : 'UTR mismatch'); await syncAll(); } catch (ex: any) { setApiErr(ex.message); }
  };
  const copyInviteCode = async (code: string) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(code);
      } else {
        const ta = document.createElement('textarea');
        ta.value = code;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      setApiErr('Could not copy invite code');
    }
  };

  const shareInviteCode = async (groupName: string, code: string) => {
    const joinUrl = `${window.location.origin}${window.location.pathname}?join=${encodeURIComponent(code)}`;
    const message = `Join my SplitLedger group "${groupName}" to split expenses & settle directly via UPI!\nInvite Code: ${code}\nJoin link: ${joinUrl}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `Join ${groupName} on SplitLedger`,
          text: message,
        });
        return;
      }
    } catch (err: any) {
      if (err?.name === 'AbortError') return;
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  };

  const logout = () => { clearToken(); setAuthed(false); };

  const navItems = [
    { id: 'profile', label: 'My Profile', short: 'Profile', icon: UserCircle },
    { id: 'dashboard', label: 'Dashboard & Groups', short: 'Groups', icon: LayoutDashboard },
    { id: 'settlements', label: 'UPI Settlements', short: 'UPI Pay', icon: ArrowLeftRight },
    { id: 'notifications', label: `Notifications${unreadCount ? ` (${unreadCount})` : ''}`, short: 'Alerts', icon: Bell },
    { id: 'settings', label: 'Settings & Support', short: 'Settings', icon: Settings },
    { id: 'developer', label: 'Developer & Releases', short: 'Dev', icon: Code2 },
  ] as const;

  const markAllNotificationsRead = async () => {
    const unread = notifs.filter((n) => !n.read);
    if (unread.length === 0) return;
    try {
      await Promise.all(unread.map((n) => api.markNotificationRead(n.id)));
      await syncAll();
    } catch (ex: any) {
      setApiErr(ex.message);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50 dark:bg-[#090D16] text-slate-900 dark:text-slate-100 transition-colors pb-20 lg:pb-0">
      <header className="lg:hidden sticky top-0 z-30 bg-slate-950/95 backdrop-blur-md text-white px-4 py-3 flex items-center justify-between border-b border-slate-800">
        <SplitLedgerLogo size="sm" forceLight />
        <div className="flex items-center gap-1.5">
          <button onClick={() => setTab('developer')} aria-label="Developer & Releases" title="Developer & Releases" className={`p-2 rounded-xl border cursor-pointer ${tab === 'developer' ? 'bg-emerald-600/20 text-emerald-400 border-emerald-500/40' : 'bg-slate-900 text-slate-400 border-slate-800'}`}><Code2 className="w-4 h-4" /></button>
          <button onClick={() => syncAll()} aria-label="Refresh" className="p-2 rounded-xl bg-slate-900 text-emerald-400 border border-slate-800 cursor-pointer"><RefreshCw className={`w-4 h-4 ${syncing ? "animate-spin" : ""}`} /></button>
          <ThemeToggle dark={dark} onToggle={() => setDark(!dark)} />
          <button onClick={logout} aria-label="Sign Out" className="p-2 rounded-xl bg-slate-900 text-slate-400 border border-slate-800 cursor-pointer"><LogOut className="w-4 h-4" /></button>
        </div>
      </header>
      <aside className="hidden lg:flex lg:w-64 bg-slate-950 text-white p-5 flex-col justify-between shrink-0 border-r border-slate-800/80">
        <div>
          <SplitLedgerLogo size="md" forceLight />
          <nav className="mt-8 space-y-1.5">
            {navItems.map(({ id, label, icon: Icon }) => (
              <button key={id} onClick={() => setTab(id)} className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${tab === id ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-950' : 'text-slate-400 hover:bg-slate-900 hover:text-white'}`}>
                <span className="flex items-center gap-3 min-w-0">
                  <span className="relative shrink-0">
                    <Icon className="w-4 h-4" />
                    {id === 'notifications' && unreadCount > 0 && (
                      <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-extrabold leading-none flex items-center justify-center">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </span>
                  <span className="truncate">{id === 'notifications' ? 'Notifications' : label}</span>
                </span>
                {id === 'notifications' && unreadCount > 0 && (
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${tab === id ? 'bg-white/20 text-white' : 'bg-rose-500/20 text-rose-400'}`}>
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>
        <button onClick={logout} className="mt-8 flex items-center gap-2 text-xs text-slate-400 hover:text-white px-3 py-2 cursor-pointer"><LogOut className="w-4 h-4" /> Sign Out</button>
      </aside>
      <main className="flex-1 p-4 sm:p-6 lg:p-10 max-w-6xl w-full mx-auto">
        <div className="hidden lg:flex items-center justify-between mb-6">
          <button type="button" onClick={() => setTab('profile')} className="text-left group cursor-pointer flex items-center gap-3">
            {user.avatarUrl ? (
              <img src={user.avatarUrl} alt={user.fullName} className="w-10 h-10 rounded-full object-cover border-2 border-emerald-500/40 shrink-0" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                {(user.fullName || 'U').trim().split(/\s+/).slice(0, 2).map((p: string) => p[0]?.toUpperCase() || '').join('')}
              </div>
            )}
            <div>
              <div className="text-xs font-semibold text-slate-400 group-hover:text-emerald-500 transition">Live Connected • {user.upiId}</div>
              <h1 className="text-xl font-extrabold group-hover:text-emerald-500 transition flex items-center gap-2">{user.fullName} <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-200/70 dark:bg-slate-800 text-slate-500 dark:text-slate-400">Profile</span></h1>
            </div>
          </button>
          <div className="flex items-center gap-2.5">
            <button onClick={() => syncAll()} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold cursor-pointer"><RefreshCw className={`w-3.5 h-3.5 text-emerald-500 ${syncing ? "animate-spin" : ""}`} /> Sync</button>
            <ThemeToggle dark={dark} onToggle={() => setDark(!dark)} />
          </div>
        </div>
        {apiErr && <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-medium">{apiErr}</div>}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-4 mb-6">
          <div className="bg-white dark:bg-slate-900 p-3 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800"><div className="text-[10px] sm:text-xs font-semibold text-slate-400 uppercase truncate">To Receive</div><div className="text-base sm:text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">₹{owedToYou.toLocaleString('en-IN')}</div></div>
          <div className="bg-white dark:bg-slate-900 p-3 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800"><div className="text-[10px] sm:text-xs font-semibold text-slate-400 uppercase truncate">To Pay</div><div className="text-base sm:text-2xl font-extrabold text-rose-600 dark:text-rose-400 mt-0.5">₹{youOwe.toLocaleString('en-IN')}</div></div>
          <div className="bg-gradient-to-br from-slate-900 to-emerald-950 border border-emerald-500/20 text-white p-3 sm:p-5 rounded-2xl"><div className="text-[10px] sm:text-xs font-semibold text-emerald-200/70 uppercase truncate">Net Balance</div><div className="text-base sm:text-2xl font-extrabold text-emerald-400 mt-0.5">{owedToYou - youOwe >= 0 ? '+' : '-'}₹{Math.abs(owedToYou - youOwe).toLocaleString('en-IN')}</div></div>
        </div>

        {tab === 'dashboard' && showGroupSetup && (
          <div className="max-w-2xl mx-auto space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold">Create or Join a Group</h2>
                <p className="text-xs text-slate-400">Start a new shared ledger or enter an invite code from a friend.</p>
              </div>
              <button
                type="button"
                onClick={() => setShowGroupSetup(false)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold cursor-pointer"
              >
                ← Back to Dashboard
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <form onSubmit={createGrp} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="text-xs font-bold uppercase text-slate-500 flex items-center gap-1.5">
                  <Plus className="w-4 h-4 text-emerald-500" /> Create New Group
                </div>
                <p className="text-xs text-slate-400">Create a split group for flatmates, trips, or shared bills.</p>
                <input
                  required
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  placeholder="e.g., Room no 612 or Goa Trip"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                />
                <button type="submit" className="w-full py-2.5 rounded-xl bg-slate-900 dark:bg-emerald-600 text-white text-xs font-semibold cursor-pointer">
                  Create Group
                </button>
              </form>
              <form onSubmit={joinGrp} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="text-xs font-bold uppercase text-slate-500 flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-emerald-500" /> Join via Invite Code
                </div>
                <p className="text-xs text-slate-400">Paste the group invite code shared by another member.</p>
                <input
                  required
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value)}
                  placeholder="Enter invite code"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono"
                />
                <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold cursor-pointer">
                  Join Group
                </button>
              </form>
            </div>
          </div>
        )}

        {tab === 'dashboard' && !showGroupSetup && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2.5 h-fit">
              <div className="flex items-center justify-between">
                <div className="text-xs font-bold uppercase text-slate-500 flex items-center gap-1.5"><Users className="w-3.5 h-3.5 text-emerald-500" /> Your Groups</div>
                <button
                  type="button"
                  onClick={() => setShowGroupSetup(true)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-semibold hover:bg-emerald-500 transition cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> New / Join
                </button>
              </div>
              {groups.length === 0 && (
                <><div className="lg:hidden flex items-center gap-2"><>
                {/* Mobile Compact Group Switcher Dropdown (< lg) */}
                <div className="lg:hidden relative">
                  <select
                    aria-label="Select Group"
                    value={activeGroup?.id || ''}
                    onChange={(e) => selectGroup(e.target.value)}
                    className="w-full appearance-none pl-3.5 pr-9 py-2.5 rounded-xl border border-emerald-500/70 bg-emerald-50/70 dark:bg-emerald-950/40 text-slate-900 dark:text-white font-bold text-sm truncate focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                  >
                    {groups.map((g) => (
                      <option
                        key={g.id}
                        value={g.id}
                        className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      >
                        {g.name} • {g.groupType} ({g.inviteCode})
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-emerald-600 dark:text-emerald-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                </div>

                {/* Desktop Full Group List (>= lg) */}
                <div className="hidden lg:block space-y-2">
                  {groups.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => selectGroup(g.id)}
                      className={`w-full text-left p-3 rounded-xl border transition cursor-pointer ${
                        g.id === activeGroup?.id
                          ? 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/40'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="font-bold text-sm truncate">{g.name}</div>
                      <div className="text-xs text-slate-500 font-mono truncate">
                        {g.groupType} • {g.inviteCode}
                      </div>
                    </button>
                  ))}
                </div>
              </>{activeGroup && (<button type="button" onClick={(e) => handleAddExpenseTrigger(e)} title="Add Expense" aria-label="Add Expense" className="w-10 h-10 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white flex items-center justify-center shadow-sm active:scale-95 transition shrink-0 cursor-pointer"><Plus className="w-5 h-5 stroke-[2.5]" /></button>)}</div><div className="hidden lg:block p-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-2">
                  <p className="text-xs text-slate-400">No groups yet.</p>
                  <button
                    type="button"
                    onClick={() => setShowGroupSetup(true)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Create or Join Group
                  </button>
                </div></>
              )}
              {groups.map((g) => (
                <div key={g.id} className={`w-full p-3 rounded-xl border transition flex items-center justify-between gap-2 ${g.id === activeGroup?.id ? 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/40' : 'border-slate-200 dark:border-slate-800'}`}>
                  <button type="button" onClick={() => selectGroup(g.id)} className="text-left min-w-0 flex-1 cursor-pointer">
                    <div className="font-bold text-sm truncate">{g.name}</div>
                    <div className="text-xs text-slate-500 font-mono truncate">{g.groupType} • {g.inviteCode}</div>
                  </button>
                  {g.id === activeGroup?.id && (
                    <button
                      type="button"
                      onClick={(e) => handleAddExpenseTrigger(e)}
                      title="Add Expense"
                      aria-label="Add Expense"
                      className="w-8 h-8 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white flex items-center justify-center shadow-sm hover:scale-105 transition shrink-0 cursor-pointer"
                    >
                      <Plus className="w-4 h-4 stroke-[2.5]" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <div className="lg:col-span-2 space-y-5">
              {activeGroup ? (<>
                <div className="bg-white dark:bg-slate-900 p-4 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                    <div><h2 className="text-base sm:text-lg font-extrabold">{activeGroup.name}</h2><span className="text-xs font-mono text-slate-500">Invite: {activeGroup.inviteCode}</span></div>
                    <div className="flex items-center gap-1.5">
                      <button type="button" onClick={() => copyInviteCode(activeGroup.inviteCode)} className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-emerald-500/15 hover:text-emerald-600 dark:hover:text-emerald-400 transition cursor-pointer">{copiedCode ? <><Check className="w-3.5 h-3.5 text-emerald-500" /> Copied!</> : <><Copy className="w-3.5 h-3.5" /> Copy</>}</button>
                      <button type="button" onClick={() => shareInviteCode(activeGroup.name, activeGroup.inviteCode)} className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition cursor-pointer"><Share2 className="w-3.5 h-3.5" /> Share</button>
                    </div>
                  </div>
                  <div className="flex sm:grid sm:grid-cols-2 md:grid-cols-3 gap-2 overflow-x-auto pb-1 mb-4 snap-x">
                    {members.map((m) => {
                      const nb = Number(balances[m.userId] ?? m.netBalance ?? 0);
                      return (
                        <div key={m.userId} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 flex sm:block items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            {m.avatarUrl ? (
                              <img src={m.avatarUrl} alt={m.fullName} className="w-8 h-8 rounded-full object-cover border border-emerald-500/30 shrink-0" />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold text-[11px] flex items-center justify-center shrink-0">
                                {(m.fullName || 'U').trim().split(/\s+/).slice(0, 2).map((p: string) => p[0]?.toUpperCase() || '').join('')}
                              </div>
                            )}
                            <div className="min-w-0"><div className="text-xs font-bold truncate">{m.fullName}</div><div className="text-[11px] font-mono text-slate-400 truncate">{m.upiId || 'No UPI'}</div></div>
                          </div>
                          <div className="flex items-center gap-2 sm:mt-1.5">
                            <div className={`text-sm font-extrabold ${nb >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>{nb >= 0 ? `+₹${nb.toFixed(2)}` : `-₹${Math.abs(nb).toFixed(2)}`}</div>
                            {m.userId !== user.id && nb > 0 && (
                              <button type="button" onClick={() => quickSettleMember(m, youOwe > 0 ? Math.min(youOwe, nb) : nb)} className="px-2 py-0.5 rounded-lg bg-emerald-600 text-white text-[11px] font-semibold cursor-pointer">
                                Pay
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {simplifiedDebts.length > 0 && (
                    <SimplifiedDebtGraph
                      groupName={activeGroup.name}
                      members={members}
                      transfers={simplifiedDebts}
                      currentUserId={user.id}
                      memberName={(uid) => memberName(uid)}
                      onPayMember={(payeeMember, amt) => quickSettleMember(payeeMember, amt)}
                      onShareWhatsApp={(fromUid, toUid, amt) => shareDebtWhatsApp(fromUid, toUid, amt)}
                    />
                  )}

                  <form id="splitledger-add-expense-form" ref={expenseFormRef} onSubmit={addExpense} className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-bold uppercase text-slate-400 mr-1">Split Mode:</span>
                      {([
                        { id: 'EQUAL', label: 'Equal (All)' },
                        { id: 'TAG', label: 'Tag Member(s)' },
                        { id: 'CUSTOM', label: 'Custom ₹' },
                      ] as const).map((mode) => (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => setSplitMode(mode.id)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                            splitMode === mode.id
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {mode.label}
                        </button>
                      ))}
                    </div>

                    {splitMode === 'TAG' && (
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-2">
                        <div className="text-[11px] text-slate-400">Select who owes this expense (unselected members are untouched):</div>
                        <div className="flex flex-wrap gap-2">
                          {members.map((m) => {
                            const selected = taggedIds.includes(m.userId);
                            return (
                              <button
                                key={m.userId}
                                type="button"
                                onClick={() => toggleTagMember(m.userId)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                                  selected
                                    ? 'border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                                    : 'border-slate-300 dark:border-slate-700 text-slate-500'
                                }`}
                              >
                                @{m.fullName}{m.userId === user.id ? ' (You)' : ''}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {splitMode === 'CUSTOM' && (
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {members.map((m) => (
                          <div key={m.userId} className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold truncate">{m.fullName}</span>
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              placeholder="0.00"
                              value={customAmts[m.userId] || ''}
                              onChange={(e) => setCustomAmts((prev) => ({ ...prev, [m.userId]: e.target.value }))}
                              className="w-24 px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <input required id="splitledger-expense-title" ref={expTitleInputRef} value={expTitle} onChange={(e) => setExpTitle(e.target.value)} placeholder="Expense title (e.g. Paid for Pranshu)" className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm" />
                      <input required type="number" min="1" step="0.01" value={expAmt} onChange={(e) => setExpAmt(e.target.value)} placeholder="₹ Amount" className="sm:w-32 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm" />
                      <button type="submit" className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-sm font-semibold cursor-pointer">
                        {splitMode === 'EQUAL' ? '+ Split Equal' : splitMode === 'TAG' ? '+ Tag & Charge' : '+ Split Custom'}
                      </button>
                    </div>
                  </form>
                </div>
                <div className="bg-white dark:bg-slate-900 p-4 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2.5">
                  <h3 className="text-xs font-bold uppercase text-slate-400">Expense Ledger</h3>
                  {expenses.length === 0 && <p className="text-xs text-slate-400">No expenses recorded in this group yet.</p>}
                  {expenses.map((ex) => (
                    <div key={ex.id} className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800">
                      <div className="min-w-0">
                        <div className="font-bold text-sm truncate">{ex.title}</div>
                        <div className="text-xs text-slate-500 truncate">
                          Paid by {memberName((ex as any).paidByUserId, ex.paidByName)}
                          {Array.isArray((ex as any).splits) && (ex as any).splits.length > 0 && (
                            <> • For {(ex as any).splits.map((sp: any) => memberName(sp.userId)).join(', ')}</>
                          )}
                        </div>
                      </div>
                      <div className="font-extrabold shrink-0">₹{Number(ex.totalAmount).toLocaleString('en-IN')}</div>
                    </div>
                  ))}
                </div>
              </>) : <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 text-center text-sm text-slate-400">Create or join a group on the left to start splitting expenses.</div>}
            </div>
          </div>
        )}

        {tab === 'settlements' && (
          <div className="space-y-5">
            <div className="bg-white dark:bg-slate-900 p-4 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold">Initiate Zero-Custody UPI Payment</h2>
                  <p className="text-xs text-slate-500">Generate a direct <code className="text-emerald-600 dark:text-emerald-400">upi://pay</code> QR link for a member in <b>{activeGroup?.name || 'your group'}</b></p>
                </div>
              </div>

              {activeGroup && otherMembers.length > 0 ? (
                <form onSubmit={startSettlement} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                  <select
                    value={stlPayeeId || otherMembers[0]?.userId || ''}
                    onChange={(e) => {
                      const uid = e.target.value;
                      setStlPayeeId(uid);
                      const targetBal = Number(balances[uid] ?? 0);
                      if (targetBal > 0 && !stlAmount) {
                        setStlAmount((youOwe > 0 ? Math.min(youOwe, targetBal) : targetBal).toFixed(2));
                      }
                    }}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                  >
                    {otherMembers.map((m) => (
                      <option key={m.userId} value={m.userId}>
                        Pay {m.fullName} ({m.upiId || 'No UPI'})
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={stlAmount}
                    onChange={(e) => setStlAmount(e.target.value)}
                    placeholder="₹ Amount to settle"
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                  />
                  <button type="submit" className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer">
                    <Send className="w-4 h-4" /> Generate UPI QR
                  </button>
                </form>
              ) : (
                <p className="text-xs text-slate-400">Select a group with at least one other member to initiate a UPI settlement.</p>
              )}
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
              <h2 className="text-base sm:text-lg font-extrabold">Settlement Ledger & Pending Verifications</h2>
              {settlements.length === 0 && <p className="text-xs text-slate-400">No settlements initiated in this group yet.</p>}
              {settlements.map((s) => (
                <div key={s.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm">
                        {memberName(s.payerId, s.payerName)} → {memberName(s.payeeId, s.payeeName)}{' '}
                        <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">₹{Number(s.amount).toLocaleString('en-IN')}</span>
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200/80 dark:bg-slate-800">{s.status}</span>
                    </div>
                    <div className="text-xs text-slate-500 break-all">
                      {s.groupName || activeGroup?.name} • <span className="font-mono">{s.payeeUpiId}</span>
                      {s.utrReference && <span className="block sm:inline font-mono text-emerald-600 dark:text-emerald-400"> • UTR: {s.utrReference}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                    {((s.status as string) === 'PENDING' || s.status === 'INITIATED') && s.payerId === user.id && (
                      <button onClick={() => setActivePayStl(s)} className="flex-1 sm:flex-initial justify-center px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
                        <QrCode className="w-3.5 h-3.5" /> Pay UPI
                      </button>
                    )}
                    {((s.status as string) === 'CONFIRMATION_PENDING' || s.status === 'PAYMENT_CLAIMED') && s.payeeId === user.id && (
                      <>
                        <button onClick={() => verifyStl(s.id, true)} className="flex-1 sm:flex-initial justify-center px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
                          <Check className="w-3.5 h-3.5" /> Verify
                        </button>
                        <button onClick={() => verifyStl(s.id, false)} className="flex-1 sm:flex-initial justify-center px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
                          <X className="w-3.5 h-3.5" /> Reject
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'notifications' && (
          <div className="bg-white dark:bg-slate-900 p-4 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
              <h2 className="text-lg font-extrabold">Notifications</h2>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5" /> Mark all as read ({unreadCount})
                </button>
              )}
            </div>
            {notifs.length === 0 && <p className="text-xs text-slate-400">No notifications yet.</p>}
            {notifs.map((n) => {
              const { groupId, groupName } = resolveNotificationGroup(n);
              return (
                <div
                  key={n.id}
                  onClick={() => handleNotificationClick(n)}
                  className={`p-4 rounded-xl border transition cursor-pointer ${
                    n.read
                      ? 'bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 hover:border-emerald-500/40'
                      : 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60 hover:border-emerald-500'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold text-sm">{n.title}</div>
                    {(groupName || groupId) && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                        <Users className="w-3 h-3" /> {groupName ? `Group: ${groupName}` : 'Open Group'} →
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{n.message}</p>
                </div>
              );
            })}
          </div>
        )}
        {tab === 'profile' && <ProfileView user={user} onProfileUpdated={() => syncAll()} />}
        {tab === 'settings' && <SettingsSupportView dark={dark} onToggleDark={() => setDark(!dark)} onAccountDeleted={logout} />}
        {tab === 'developer' && <DeveloperReleaseView />}
      </main>
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-slate-950/95 backdrop-blur-md border-t border-slate-800/90 px-2 py-1.5">
        <div className="grid grid-cols-5 items-center gap-1 max-w-md mx-auto">
          {(['profile', 'settlements', 'dashboard', 'notifications', 'settings'] as const).map((id) => {
            const item = navItems.find((n) => n.id === id)!;
            const Icon = item.icon;
            const isCenter = id === 'dashboard';
            const isActive = tab === id;

            return (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`relative flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all cursor-pointer ${
                  isCenter
                    ? isActive
                      ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-950'
                      : 'bg-emerald-500/12 text-emerald-400 border border-emerald-500/30'
                    : isActive
                      ? 'text-emerald-400 bg-slate-900/80'
                      : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="relative inline-flex items-center justify-center mb-0.5">
                  <Icon className="w-4 h-4" />
                  {id === 'notifications' && unreadCount > 0 && (
                    <span className="absolute -top-1.5 -right-2 min-w-[14px] h-[14px] px-1 rounded-full bg-rose-500 text-white text-[9px] font-extrabold leading-none flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </span>
                <span className="text-[10px] font-semibold leading-tight truncate max-w-full">
                  {item.short}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
      {tab === 'dashboard' && !showGroupSetup && activeGroup && (
        <button
          type="button"
          onClick={(e) => handleAddExpenseTrigger(e)}
          aria-label="Add New Expense"
          title="Add New Expense"
          className="fixed bottom-20 right-4 lg:bottom-8 lg:right-8 z-40 w-14 h-14 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-105 active:scale-95 text-white shadow-xl shadow-emerald-950/40 flex items-center justify-center transition cursor-pointer"
        >
          <Plus className="w-7 h-7 stroke-[2.5]" />
        </button>
      )}
      {activePayStl && <UpiSettlementModal settlement={activePayStl} onClose={() => setActivePayStl(null)} onClaimUtr={claimUtr} />}
    </div>
  );
}
export default App;