import type { FeatureID, PermissionDecision, UserStatus } from './types';
import { isExpired } from './time';
import { VIP_QUOTA } from './quota';
import type { AssetGoal, Goal, Task } from '../types';

type Context = {
  tasks?: Task[];
  goals?: Goal[];
  assetGoals?: AssetGoal[];
};

export function checkPermission(featureID: FeatureID, status: UserStatus, ctx: Context = {}): PermissionDecision {
  // 付费页本身永远允许打开
  if (featureID === 'Paywall') return { ok: true };

  const trialExpired = isExpired(status.trialEndsAt);
  const isVIPOrInTrial = status.isVIP || !trialExpired;

  // 试用期内：按“VIP 权限”放开（更符合你的 3 天 Trial 价值感）
  if (isVIPOrInTrial) return { ok: true };

  switch (featureID) {
    case 'GoalCreateOver10': {
      const n = (ctx.goals?.length || 0) + (ctx.assetGoals?.length || 0);
      if (n >= 10) {
        return {
          ok: false,
          reason: 'OVER_QUOTA',
          featureID,
          message: '免费用户最多创建 10 个目标。升级会员可解锁无限目标与冻结解除。',
        };
      }
      return { ok: true };
    }
    case 'TaskModuleCreateOver10': {
      const n = ctx.tasks?.length || 0;
      if (n >= VIP_QUOTA.maxTaskModulesFree) {
        return {
          ok: false,
          reason: 'OVER_QUOTA',
          featureID,
          message: '免费用户最多创建 10 个任务模块。升级会员可解锁无限创建与冻结解除。',
        };
      }
      return { ok: true };
    }
    case 'TaskGoalLimit2': {
      const n = ctx.goals?.length || 0;
      if (n >= VIP_QUOTA.maxTaskGoalsFree) {
        return {
          ok: false,
          reason: 'OVER_QUOTA',
          featureID,
          message: '免费用户最多创建 2 个任务目标。升级会员可解锁无限数量。',
        };
      }
      return { ok: true };
    }
    case 'AssetGoalLimit2': {
      const n = ctx.assetGoals?.length || 0;
      if (n >= VIP_QUOTA.maxAssetGoalsFree) {
        return {
          ok: false,
          reason: 'OVER_QUOTA',
          featureID,
          message: '免费用户最多创建 2 个资产目标。升级会员可解锁无限数量。',
        };
      }
      return { ok: true };
    }
    case 'FinanceConfig': {
      return {
        ok: false,
        reason: 'NEED_VIP',
        featureID,
        message: '该财务高级配置需要会员权限。免费用户仅保留“记一笔 + 主业/副业收入配置”。',
      };
    }
    default:
      return { ok: true };
  }
}

export async function guard<T>(
  featureID: FeatureID,
  status: UserStatus,
  ctx: Context,
  onDenied: (d: Exclude<PermissionDecision, { ok: true }>) => void,
  action: () => Promise<T> | T,
): Promise<T | undefined> {
  const decision = checkPermission(featureID, status, ctx);
  if (decision.ok) return await action();
  const denied = decision as Exclude<PermissionDecision, { ok: true }>;
  onDenied(denied);
  return undefined;
}

