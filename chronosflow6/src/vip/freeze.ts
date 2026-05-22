import type { AssetGoal, Goal } from '../types';
import type { UserStatus } from './types';
import { isExpired } from './time';
import { freezeOverQuotaGoals } from './quota';

export function applyFreezeIfNeeded(params: {
  status: UserStatus;
  goals: Goal[];
  assetGoals: AssetGoal[];
}) {
  const { status, goals, assetGoals } = params;
  // VIP 或试用期内不冻结
  if (status.isVIP) return { goals, assetGoals, changed: false };
  if (!isExpired(status.trialEndsAt)) return { goals, assetGoals, changed: false };

  // 规则：第 11 个及以后冻结。这里按当前数组顺序冻结，确保“前 10 个”保留使用。
  const combined = [
    ...goals.map((g) => ({ kind: 'goal' as const, id: g.id })),
    ...assetGoals.map((g) => ({ kind: 'asset' as const, id: g.id })),
  ];

  const allowIds = new Set(combined.slice(0, 10).map((x) => `${x.kind}:${x.id}`));

  let changed = false;
  const nextGoals = goals.map((g) => {
    const frozen = !allowIds.has(`goal:${g.id}`);
    if (!!g.isFrozen !== frozen) changed = true;
    return { ...g, isFrozen: frozen };
  });
  const nextAssetGoals = assetGoals.map((g) => {
    const frozen = !allowIds.has(`asset:${g.id}`);
    if (!!g.isFrozen !== frozen) changed = true;
    return { ...g, isFrozen: frozen };
  });

  return { goals: nextGoals, assetGoals: nextAssetGoals, changed };
}

