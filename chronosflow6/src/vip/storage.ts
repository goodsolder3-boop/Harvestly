import type { UserStatus } from './types';

const KEY = 'vip_user_status_v1';

export function loadUserStatus(): UserStatus {
  const raw = localStorage.getItem(KEY);
  if (!raw) return { isVIP: false };
  try {
    const parsed = JSON.parse(raw) as UserStatus;
    return {
      isVIP: !!parsed.isVIP,
      trialEndsAt: parsed.trialEndsAt,
      registeredAt: parsed.registeredAt,
    };
  } catch {
    return { isVIP: false };
  }
}

export function saveUserStatus(status: UserStatus) {
  localStorage.setItem(KEY, JSON.stringify(status));
}

