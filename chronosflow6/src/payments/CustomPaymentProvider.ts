import type { PaymentProvider, PaywallPlan, PurchaseResult, SubscriptionStatus } from './PaymentProvider';

/**
 * 预留的第三方支付接口（微信/支付宝/自建支付等）。
 * 当前不实现，只用于让业务层不依赖具体支付 SDK。
 */
export class CustomPaymentProvider implements PaymentProvider {
  readonly id = 'custom';

  async configure(): Promise<void> {
    // no-op
  }

  async getStatus(): Promise<SubscriptionStatus> {
    return { isVIP: false };
  }

  async purchase(_plan: PaywallPlan): Promise<PurchaseResult> {
    return { ok: false, errorMessage: 'CustomPaymentProvider 未实现' };
  }

  async restore(): Promise<PurchaseResult> {
    return { ok: false, errorMessage: 'CustomPaymentProvider 未实现' };
  }
}

