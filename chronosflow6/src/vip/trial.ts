import type { UserStatus } from './types';
import { addDaysMs } from './time';

export function ensureTrial(status: UserStatus, now = Date.now()): UserStatus {
  // 以“首次注册登录”为口径：registeredAt 未设置时不自动开 trial
  if (!status.registeredAt) return status;
  if (status.trialEndsAt) return status;

  const reg = Date.parse(status.registeredAt);
  if (Number.isNaN(reg)) return status;

  return {
    ...status,
    trialEndsAt: new Date(addDaysMs(reg, 3)).toISOString(),
  };
}

export function computeFlashSale(status: UserStatus) {
  // Android：注册起 3 天 trial + 2 天闪购（总计 5 天）
  const reg = status.registeredAt ? Date.parse(status.registeredAt) : NaN;
  if (Number.isNaN(reg)) return { active: false, endsAt: undefined as string | undefined };
  const endsAt = new Date(addDaysMs(reg, 5)).toISOString();
  const active = Date.now() < Date.parse(endsAt);
  return { active, endsAt };
}

