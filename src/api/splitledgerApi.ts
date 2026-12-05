const BASE = '/api/v1';

export const getToken = () => localStorage.getItem('sl-jwt') || '';
export const setToken = (t: string) => localStorage.setItem('sl-jwt', t);
export const clearToken = () => localStorage.removeItem('sl-jwt');

async function req<T>(path: string, opts: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(opts.headers as Record<string, string> || {}),
  };
  const res = await fetch(`${BASE}${path}`, { ...opts, headers });
  const text = await res.text();
  const data = text ? JSON.parse(text) : {};
  if (res.status === 401 && !path.startsWith('/auth/')) {
    clearToken();
    window.location.reload();
  }
  if (!res.ok) throw new Error(data.message || data.error || `HTTP ${res.status}`);
  return data as T;
}

export const api = {
  register: (body: { fullName: string; email: string; password: string; upiId: string }) =>
    req('/auth/register/initiate', { method: 'POST', body: JSON.stringify(body) }),
  verifyOtp: (body: { email: string; otp: string }) =>
    req<{ accessToken: string }>('/auth/register/verify', { method: 'POST', body: JSON.stringify(body) }),
  googleLogin: (idToken: string) => req<any>('/auth/google', { method: 'POST', body: JSON.stringify({ idToken }) }),
  login: (body: { email: string; password: string }) =>
    req<{ accessToken: string }>('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  forgotPasswordInit: (body: { email: string }) =>
    req<{ message: string }>('/auth/forgot-password/initiate', { method: 'POST', body: JSON.stringify(body) }),
  forgotPasswordReset: (body: { email: string; otp: string; newPassword: string }) =>
    req<{ message: string }>('/auth/forgot-password/reset', { method: 'POST', body: JSON.stringify(body) }),
  me: () => req<{ id: string; fullName: string; email: string; upiId: string; avatarUrl?: string | null }>('/users/me'),
  updateProfile: (body: { fullName: string; upiId: string }) =>
    req<{ id: string; fullName: string; email: string; upiId: string; avatarUrl?: string | null }>('/users/me', { method: 'PATCH', body: JSON.stringify(body) }),
  updateUpi: (upiId: string) =>
    req('/users/me/upi', { method: 'PATCH', body: JSON.stringify({ upiId }) }),
  deleteAccount: (password: string) =>
    req('/users/me', { method: 'DELETE', body: JSON.stringify({ password }) }),
  changePassword: (body: { currentPassword: string; newPassword: string }) =>
    req('/users/change-password', { method: 'POST', body: JSON.stringify(body) }),
  sendSupport: (body: { category: string; subject: string; description: string }) =>
    req('/support', { method: 'POST', body: JSON.stringify(body) }),
  getGroups: () => req<any[]>('/groups'),
  createGroup: (body: { name: string; groupType: string }) =>
    req<any>('/groups', { method: 'POST', body: JSON.stringify(body) }),
  joinGroup: (inviteCode: string) =>
    req<any>('/groups/join', { method: 'POST', body: JSON.stringify({ inviteCode }) }),
  getExpenses: (groupId: string) => req<any[]>(`/expenses/group/${groupId}`),
  getGroupBalances: (groupId: string) => req<any[]>(`/settlements/group/${groupId}/balances`),
  getSimplifiedDebts: (groupId: string) => req<any[]>(`/settlements/group/${groupId}/simplified`),
  createExpense: (body: any) => req<any>('/expenses', { method: 'POST', body: JSON.stringify(body) }),
  getSettlements: () => req<any[]>('/settlements/pending-verifications'),
  getGroupSettlements: (groupId: string) => req<any[]>(`/settlements/group/${groupId}`),
  initiateSettlement: (body: any) => req<any>('/settlements', { method: 'POST', body: JSON.stringify(body) }),
  claimUtr: (id: string, utrReference: string) =>
    req(`/settlements/${id}/claim-payment`, { method: 'POST', body: JSON.stringify({ utrReference }) }),
  verifySettlement: (id: string, approved: boolean, rejectionRemarks?: string) =>
    req(`/settlements/${id}/verify`, { method: 'POST', body: JSON.stringify({ approved, rejectionRemarks }) }),
  getNotifications: () => req<any[]>('/notifications'),
  markNotificationRead: (id: string) => req(`/notifications/${id}/read`, { method: 'PATCH' }),
};
