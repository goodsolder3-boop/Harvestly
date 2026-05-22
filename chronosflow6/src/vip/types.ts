export type FeatureID =
  | 'GoalCreateOver10'
  | 'TaskModuleCreateOver10'
  | 'TaskGoalLimit2'
  | 'AssetGoalLimit2'
  | 'FinanceConfig'
  | 'Paywall';

export type UserStatus = {
  isVIP: boolean;
  /**
   * Trial 截止时间（ISO 字符串），到期后若未续费则触发冻结/额度限制。
   */
  trialEndsAt?: string;
  /**
   * 首次注册时间（ISO 字符串），用于 Trial/闪购倒计时。
   */
  registeredAt?: string;
};

export type PermissionDecision =
  | { ok: true }
  | {
      ok: false;
      reason: 'NEED_VIP' | 'TRIAL_EXPIRED' | 'OVER_QUOTA';
      featureID: FeatureID;
      message: string;
    };

