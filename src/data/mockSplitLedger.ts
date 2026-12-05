export interface UserProfile { id: string; fullName: string; email: string; upiId: string; avatarUrl?: string | null; }
export interface GroupMember { userId: string; fullName: string; upiId: string; netBalance: number; avatarUrl?: string | null; }
export interface ExpenseItem { id: string; groupId: string; title: string; category: string; totalAmount: number; paidByName: string; splitCount: number; createdAt: string; }
export interface SettlementItem { id: string; groupId: string; groupName: string; payerId: string; payerName: string; payeeId: string; payeeName: string; payeeUpiId: string; amount: number; status: 'INITIATED'|'PAYMENT_CLAIMED'|'COMPLETED'|'REJECTED'; utrReference?: string; rejectionReason?: string; createdAt: string; }
export interface AppNotificationItem { id: string; eventType?: string; title: string; message: string; referenceId?: string | null; groupId?: string | null; groupName?: string | null; read: boolean; createdAt: string; }
export interface GroupItem { id: string; name: string; groupType: string; inviteCode: string; members: GroupMember[]; }

export const INITIAL_USER: UserProfile = { id: 'u-praveen', fullName: 'Praveen Kumar Pandey', email: 'praveen@splitledger.in', upiId: 'praveen@okicici' };
export const INITIAL_GROUPS: GroupItem[] = [
  { id: 'g-goa', name: 'Goa Winter Sprint', groupType: 'TRIP', inviteCode: 'GOA-8842', members: [
    { userId: 'u-praveen', fullName: 'Praveen Kumar Pandey', upiId: 'praveen@okicici', netBalance: 1450 },
    { userId: 'u-rohan', fullName: 'Rohan Sharma', upiId: 'rohan@okaxis', netBalance: -850 },
    { userId: 'u-ananya', fullName: 'Ananya Verma', upiId: 'ananya@ybl', netBalance: -600 }
  ]},
  { id: 'g-flat', name: 'Hinjawadi Phase 2 Flat', groupType: 'HOME', inviteCode: 'FLAT-3091', members: [
    { userId: 'u-praveen', fullName: 'Praveen Kumar Pandey', upiId: 'praveen@okicici', netBalance: -420 },
    { userId: 'u-vikram', fullName: 'Vikram Nair', upiId: 'vikram@okhdfcbank', netBalance: 420 }
  ]}
];
export const INITIAL_EXPENSES: ExpenseItem[] = [
  { id: 'e-1', groupId: 'g-goa', title: 'Beach Shack Dinner', category: 'FOOD', totalAmount: 2550, paidByName: 'Praveen Kumar Pandey', splitCount: 3, createdAt: 'Today, 2:15 PM' },
  { id: 'e-2', groupId: 'g-goa', title: 'Scooter Rentals', category: 'TRAVEL', totalAmount: 1800, paidByName: 'Praveen Kumar Pandey', splitCount: 3, createdAt: 'Yesterday' },
  { id: 'e-3', groupId: 'g-flat', title: 'ACT Fibernet Bill', category: 'UTILITIES', totalAmount: 840, paidByName: 'Vikram Nair', splitCount: 2, createdAt: 'Dec 1' }
];
export const INITIAL_SETTLEMENTS: SettlementItem[] = [
  { id: 's-1', groupId: 'g-flat', groupName: 'Hinjawadi Phase 2 Flat', payerId: 'u-praveen', payerName: 'Praveen Kumar Pandey', payeeId: 'u-vikram', payeeName: 'Vikram Nair', payeeUpiId: 'vikram@okhdfcbank', amount: 420, status: 'INITIATED', createdAt: 'Today' },
  { id: 's-2', groupId: 'g-goa', groupName: 'Goa Winter Sprint', payerId: 'u-rohan', payerName: 'Rohan Sharma', payeeId: 'u-praveen', payeeName: 'Praveen Kumar Pandey', payeeUpiId: 'praveen@okicici', amount: 850, status: 'PAYMENT_CLAIMED', utrReference: '433819204512', createdAt: 'Today' }
];
export const INITIAL_NOTIFICATIONS: AppNotificationItem[] = [
  { id: 'n-1', title: 'UPI Payment Claimed (₹850)', message: 'Rohan Sharma submitted UTR 433819204512 for Goa Winter Sprint.', read: false, createdAt: '12m ago' },
  { id: 'n-2', title: 'Expense Split Reconciled', message: 'Beach Shack Dinner (₹2,550) split 3 ways.', read: true, createdAt: '2h ago' }
];
