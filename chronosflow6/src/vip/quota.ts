import type { AssetGoal, Goal, Task } from '../types';

export const VIP_QUOTA = {
  // 业务规则：非 VIP 在创建第 11 个时拦截（即最多 10 个）
  maxTaskModulesFree: 10,
  maxTaskGoalsFree: 2,
  maxAssetGoalsFree: 2,
};

export function freezeOverQuotaGoals<T extends { isFrozen?: boolean }>(items: T[], freeLimit: number): T[] {
  return items.map((it, idx) => ({
    ...it,
    isFrozen: idx >= freeLimit,
  }));
}

export function countActiveNotFrozen<T extends { isFrozen?: boolean }>(items: T[]) {
  return items.filter((x) => !x.isFrozen).length;
}

export function canCreateTaskModule(tasks: Task[], isVIP: boolean) {
  if (isVIP) return true;
  return tasks.length < VIP_QUOTA.maxTaskModulesFree;
}

export function canCreateTaskGoal(goals: Goal[], isVIP: boolean) {
  if (isVIP) return true;
  return goals.length < VIP_QUOTA.maxTaskGoalsFree;
}

export function canCreateAssetGoal(assetGoals: AssetGoal[], isVIP: boolean) {
  if (isVIP) return true;
  return assetGoals.length < VIP_QUOTA.maxAssetGoalsFree;
}

