import { AnimatePresence, motion } from 'motion/react';
import { Crown, Leaf, Sparkles, X, CheckCircle2, Timer } from 'lucide-react';
import { cn } from '../lib/utils';
import type { UserStatus } from '../vip/types';
import { PRICE_CONFIG, type PlatformKey } from '../vip/priceConfig';
import { computeFlashSale } from '../vip/trial';

function formatCountdown(msLeft: number) {
  const s = Math.max(0, Math.floor(msLeft / 1000));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = s % 60;
  if (d > 0) return `${d}天 ${h}小时`;
  if (h > 0) return `${h}小时 ${m}分`;
  return `${m}分 ${ss}秒`;
}

export function PaywallModal(props: {
  open: boolean;
  platform: PlatformKey;
  userStatus: UserStatus;
  onClose: () => void;
  onPurchase: (plan: 'monthly' | 'annual' | 'lifetime') => void;
  onRestore?: () => void;
}) {
  const { open, platform, userStatus, onClose, onPurchase, onRestore } = props;
  const cfg = PRICE_CONFIG[platform];
  const flash = computeFlashSale(userStatus);
  const flashMsLeft = flash.endsAt ? Date.parse(flash.endsAt) - Date.now() : 0;

  const lifetimePrice = cfg.lifetimeDiscountCNY ?? cfg.lifetimeOriginalCNY;
  const flashExtra = platform === 'android' && flash.active ? (cfg.flashSaleExtraOffCNY || 0) : 0;
  const flashFinal = Math.max(0, lifetimePrice - flashExtra);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[1100] bg-[#4A3728]/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.96, y: 24, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.96, y: 24, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="relative w-full max-w-md overflow-hidden rounded-[2.75rem] border-2 border-[#D4C5B0] shadow-2xl bg-[#FDF9F0]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-[#BF5938]/10 blur-3xl" />
            <div className="absolute -bottom-28 -left-28 w-72 h-72 rounded-full bg-[#606C38]/10 blur-3xl" />

            <div className="p-7 relative">
              <button
                onClick={onClose}
                className="absolute right-5 top-5 p-2 rounded-full hover:bg-[#BF5938]/10 transition-colors"
                aria-label="close"
              >
                <X className="w-5 h-5 text-[#705C4E]" />
              </button>

              <div className="flex items-center gap-4 mb-5">
                <div className="w-14 h-14 rounded-2xl bg-[#4A3728] border-2 border-[#4A3728] shadow-[3px_3px_0px_#D4C5B0] flex items-center justify-center">
                  <Crown className="w-7 h-7 text-[#FDF6E3]" />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-[#4A3728] tracking-tight">会员订阅</h3>
                  <p className="text-[10px] font-black text-[#A67C52] uppercase tracking-widest mt-1">
                    月度 / 年度 / 终身（Best Value）
                  </p>
                </div>
              </div>

              {platform === 'android' && flash.active && (
                <div className="mb-4 bg-[#4A3728] text-[#FDF6E3] rounded-2xl p-4 border-2 border-[#4A3728] shadow-[3px_3px_0px_#D4C5B0]">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Timer className="w-4 h-4" />
                      <span className="text-xs font-black tracking-widest">限时闪购</span>
                    </div>
                    <span className="text-[10px] font-black opacity-90">{formatCountdown(flashMsLeft)}</span>
                  </div>
                  <div className="mt-2 text-sm font-black">
                    终身买断额外立减 {cfg.currencySymbol}
                    {cfg.flashSaleExtraOffCNY}
                  </div>
                </div>
              )}

              <div className="space-y-3">
                {/* Monthly */}
                <button
                  onClick={() => onPurchase('monthly')}
                  className={cn(
                    'w-full text-left bg-white rounded-2xl border-2 border-[#E8D9C5] p-4 shadow-sm hover:border-[#BF5938]/40 transition-all',
                  )}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#BF5938]" />
                      <span className="font-black text-[#4A3728]">月度</span>
                    </div>
                    <div className="font-black text-[#BF5938]">
                      {cfg.currencySymbol}
                      {cfg.monthlyCNY}
                      <span className="text-xs text-[#A67C52]"> / 月</span>
                    </div>
                  </div>
                  <div className="mt-1 text-[10px] font-bold text-[#8B7E74]">适合短期体验，随时取消</div>
                </button>

                {/* Annual */}
                <button
                  onClick={() => onPurchase('annual')}
                  className={cn(
                    'w-full text-left bg-white rounded-2xl border-2 border-[#E8D9C5] p-4 shadow-sm hover:border-[#606C38]/40 transition-all',
                  )}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Leaf className="w-4 h-4 text-[#606C38]" />
                      <span className="font-black text-[#4A3728]">年度</span>
                    </div>
                    <div className="font-black text-[#606C38]">
                      {cfg.currencySymbol}
                      {cfg.annualCNY}
                      <span className="text-xs text-[#A67C52]"> / 年</span>
                    </div>
                  </div>
                  <div className="mt-1 text-[10px] font-bold text-[#8B7E74]">更省心，平均每月更划算</div>
                </button>

                {/* Lifetime (Anchor / Best Value) */}
                <button
                  onClick={() => onPurchase('lifetime')}
                  className={cn(
                    'w-full text-left rounded-2xl border-2 p-4 shadow-[3px_3px_0px_#D4C5B0] transition-all',
                    'bg-[#FDF6E3] border-[#4A3728] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_#D4C5B0]',
                  )}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Crown className="w-4 h-4 text-[#4A3728]" />
                      <span className="font-black text-[#4A3728]">终身买断</span>
                      <span className="ml-2 px-2 py-0.5 rounded-full bg-[#BF5938] text-white text-[10px] font-black">
                        Best Value
                      </span>
                    </div>
                    <div className="text-right">
                      {cfg.lifetimeDiscountCNY ? (
                        <div className="text-[10px] font-black text-[#A1887F] line-through">
                          {cfg.currencySymbol}
                          {cfg.lifetimeOriginalCNY}
                        </div>
                      ) : (
                        <div className="text-[10px] font-black text-[#A1887F]">一次买断</div>
                      )}
                      <div className="font-black text-[#4A3728]">
                        {cfg.currencySymbol}
                        {platform === 'android' && flash.active ? flashFinal : lifetimePrice}
                      </div>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-[10px] font-bold text-[#705C4E]">
                    <CheckCircle2 className="w-4 h-4 text-[#606C38]" />
                    <span>一次付费，长期使用；最适合作为价格锚点引导</span>
                  </div>
                </button>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={onClose}
                  className="flex-1 py-4 rounded-2xl bg-white border-2 border-[#D4C5B0] text-[#705C4E] font-black shadow-sm active:scale-[0.99]"
                >
                  先逛逛
                </button>
                <button
                  onClick={() => onPurchase('lifetime')}
                  className="flex-[1.25] py-4 rounded-2xl bg-[#BF5938] border-2 border-[#4A3728] text-white font-black shadow-[3px_3px_0px_#4A3728] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[2px_2px_0px_#4A3728] transition-all"
                >
                  选择 Best Value
                </button>
              </div>

              {onRestore && (
                <button
                  onClick={onRestore}
                  className="mt-4 w-full py-3 rounded-2xl border-2 border-dashed border-[#BF5938]/30 text-[#BF5938] font-black text-xs hover:bg-[#BF5938]/5 transition-all"
                >
                  恢复购买
                </button>
              )}

              <p className="mt-4 text-[10px] text-[#A1887F] font-bold text-center">
                注：真实价格以商店与 RevenueCat 返回为准。本页数字为营销锚点展示（可在 `src/vip/priceConfig.ts` 修改）。
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

