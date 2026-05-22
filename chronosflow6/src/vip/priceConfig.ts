/**
 * ===========================
 * 价格配置（这里可以手动改数字）
 * ===========================
 *
 * 重要说明：
 * - 真实扣费金额必须以 App Store / Google Play 后台配置为准（RevenueCat 读取的也是后台价格）。
 * - 这里的价格配置用于“价格锚点 UI 展示/营销文案”（例如：划线价、折扣价、闪购再减）。
 * - 如果你想改“展示出来的数字”，就在本文件改。
 */

export type PricePlanId = 'monthly' | 'annual' | 'lifetime';

export type PlatformKey = 'ios' | 'android' | 'web';

export type PriceConfig = Record<
  PlatformKey,
  {
    currencySymbol: '¥';
    monthlyCNY: number;
    annualCNY: number;
    lifetimeOriginalCNY: number;
    lifetimeDiscountCNY?: number;
    /**
     * 限时闪购：仅 Android，新用户从注册起总计 5 天有效（3 天 Trial + 2 天）。
     * 例如：折扣价 68 再减 8 = 60
     */
    flashSaleExtraOffCNY?: number;
    flashSaleWindowHours?: number;
  }
>;

export const PRICE_CONFIG: PriceConfig = {
  android: {
    currencySymbol: '¥',
    monthlyCNY: 8,
    annualCNY: 48,
    lifetimeOriginalCNY: 128,
    lifetimeDiscountCNY: 68,
    flashSaleExtraOffCNY: 8,
    flashSaleWindowHours: 48,
  },
  ios: {
    currencySymbol: '¥',
    monthlyCNY: 12,
    annualCNY: 68,
    lifetimeOriginalCNY: 128,
  },
  web: {
    currencySymbol: '¥',
    monthlyCNY: 8,
    annualCNY: 48,
    lifetimeOriginalCNY: 128,
    lifetimeDiscountCNY: 68,
    flashSaleExtraOffCNY: 8,
    flashSaleWindowHours: 48,
  },
};

