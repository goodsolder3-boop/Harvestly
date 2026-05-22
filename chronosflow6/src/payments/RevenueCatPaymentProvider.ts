import { Capacitor } from '@capacitor/core';
import { Purchases, LOG_LEVEL, PURCHASES_ARE_COMPLETED_BY_TYPE, STOREKIT_VERSION } from '@revenuecat/purchases-capacitor';
import type { PaymentProvider, PaywallPlan, PurchaseResult, SubscriptionStatus } from './PaymentProvider';

function pickApiKey() {
  const platform = Capacitor.getPlatform();
  if (platform === 'ios') return import.meta.env.VITE_REVENUECAT_IOS_API_KEY;
  if (platform === 'android') return import.meta.env.VITE_REVENUECAT_ANDROID_API_KEY;
  return undefined;
}

export class RevenueCatPaymentProvider implements PaymentProvider {
  readonly id = 'revenuecat';
  private configured = false;

  constructor(private entitlementId: string) {}

  async configure(params: { appUserId?: string | null }): Promise<void> {
    const platform = Capacitor.getPlatform();
    if (platform !== 'ios' && platform !== 'android') return;

    if (this.configured) return;
    const apiKey = pickApiKey();
    if (!apiKey) {
      console.warn('[RevenueCat] Missing API key. Set VITE_REVENUECAT_IOS_API_KEY / VITE_REVENUECAT_ANDROID_API_KEY.');
      return;
    }

    try {
      await Purchases.setLogLevel({ level: LOG_LEVEL.DEBUG });
    } catch {
      // ignore
    }

    await Purchases.configure({
      apiKey,
      appUserID: params.appUserId ?? null,
      purchasesAreCompletedBy: PURCHASES_ARE_COMPLETED_BY_TYPE.REVENUECAT,
      storeKitVersion: STOREKIT_VERSION.DEFAULT,
      shouldShowInAppMessagesAutomatically: true,
    } as any);

    // CustomerInfo update listener -> no-op here; App 层会主动 getStatus 拉取
    this.configured = true;
  }

  async getStatus(): Promise<SubscriptionStatus> {
    const platform = Capacitor.getPlatform();
    if (platform !== 'ios' && platform !== 'android') return { isVIP: false, entitlementId: this.entitlementId };

    try {
      const info = await Purchases.getCustomerInfo();
      const ent = (info?.customerInfo?.entitlements?.active || {})[this.entitlementId];
      return { isVIP: !!ent, entitlementId: this.entitlementId };
    } catch (e: any) {
      console.warn('[RevenueCat] getCustomerInfo failed', e);
      return { isVIP: false, entitlementId: this.entitlementId };
    }
  }

  async purchase(plan: PaywallPlan): Promise<PurchaseResult> {
    if (!this.configured) {
      return { ok: false, errorMessage: 'RevenueCat 未初始化：请先配置 Public SDK Key（见 .env.local）' };
    }
    try {
      const offerings = await Purchases.getOfferings();
      const current = offerings?.current;
      if (!current) return { ok: false, errorMessage: '暂时无法获取商品信息（Offerings 为空）' };

      // 使用 RevenueCat 的 Package 作为购买入口
      const pkg =
        plan === 'monthly'
          ? current?.availablePackages?.find((p: any) => p.identifier === '$rc_monthly') || current?.monthly
          : plan === 'annual'
            ? current?.availablePackages?.find((p: any) => p.identifier === '$rc_annual') || current?.annual
            : current?.availablePackages?.find((p: any) => p.identifier === '$rc_lifetime') || current?.lifetime;

      if (!pkg) return { ok: false, errorMessage: '未找到对应的购买套餐（Package）' };

      const res = await Purchases.purchasePackage({ aPackage: pkg } as any);
      const ent = (res?.customerInfo?.entitlements?.active || {})[this.entitlementId];
      return { ok: !!ent };
    } catch (e: any) {
      const msg = e?.message || '购买失败';
      // RevenueCat 在不同平台的取消错误码不完全一致，这里按 message 容错
      const cancelled = /cancel/i.test(msg);
      return { ok: false, cancelled, errorMessage: msg };
    }
  }

  async restore(): Promise<PurchaseResult> {
    if (!this.configured) {
      return { ok: false, errorMessage: 'RevenueCat 未初始化：请先配置 Public SDK Key（见 .env.local）' };
    }
    try {
      const res = await Purchases.restorePurchases();
      const ent = (res?.customerInfo?.entitlements?.active || {})[this.entitlementId];
      return { ok: !!ent };
    } catch (e: any) {
      return { ok: false, errorMessage: e?.message || '恢复购买失败' };
    }
  }
}

