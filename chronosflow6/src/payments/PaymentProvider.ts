import type { FeatureID } from '../vip/types';

export type PaywallPlan = 'monthly' | 'annual' | 'lifetime';

export type PurchaseResult = {
  ok: boolean;
  cancelled?: boolean;
  errorMessage?: string;
};

export type SubscriptionStatus = {
  isVIP: boolean;
  entitlementId?: string;
};

export interface PaymentProvider {
  readonly id: string;

  /**
   * 初始化 SDK。应在用户登录后（有 appUserId）或启动时（匿名）调用一次。
   */
  configure(params: { appUserId?: string | null }): Promise<void>;

  /**
   * 拉取订阅状态（VIP entitlement）。
   */
  getStatus(): Promise<SubscriptionStatus>;

  /**
   * 购买指定方案。
   */
  purchase(plan: PaywallPlan): Promise<PurchaseResult>;

  /**
   * 恢复购买。
   */
  restore(): Promise<PurchaseResult>;

  /**
   * 可选：当权限被拒绝时做埋点/日志。
   */
  trackDenied?(featureID: FeatureID): Promise<void>;
}

