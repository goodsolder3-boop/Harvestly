import { AnimatePresence, motion } from 'motion/react';
import { Crown, Leaf, Sparkles, X } from 'lucide-react';
import { cn } from '../lib/utils';

export function UpgradeModal(props: {
  open: boolean;
  title?: string;
  message: string;
  onClose: () => void;
  onUpgrade: () => void;
}) {
  const { open, title = '解锁庄园特权', message, onClose, onUpgrade } = props;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[1000] bg-[#4A3728]/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.96, y: 24, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.96, y: 24, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className={cn(
              'relative w-full max-w-md overflow-hidden rounded-[2.5rem] border-2 border-[#D4C5B0] shadow-2xl',
              'bg-[#FDF9F0]',
            )}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Wood-like header texture */}
            <div
              className="absolute inset-0 opacity-[0.14]"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(90deg, rgba(62,39,35,0.35) 0px, rgba(62,39,35,0.10) 18px, rgba(62,39,35,0.22) 36px)',
              }}
            />
            <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-[#BF5938]/10 blur-3xl" />
            <div className="absolute -bottom-28 -left-28 w-72 h-72 rounded-full bg-[#606C38]/10 blur-3xl" />

            <div className="relative p-7">
              <button
                onClick={onClose}
                className="absolute right-5 top-5 p-2 rounded-full hover:bg-[#BF5938]/10 transition-colors"
                aria-label="close"
              >
                <X className="w-5 h-5 text-[#705C4E]" />
              </button>

              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 rounded-2xl bg-[#BF5938] border-2 border-[#4A3728] shadow-[3px_3px_0px_#4A3728] flex items-center justify-center">
                  <Crown className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-[#4A3728] tracking-tight">{title}</h3>
                  <p className="text-[10px] font-black text-[#A67C52] uppercase tracking-widest mt-1">
                    用更少的焦虑，换更快的成长
                  </p>
                </div>
              </div>

              <div className="bg-white/70 border border-[#D4C5B0]/60 rounded-2xl p-4">
                <p className="text-sm font-bold text-[#705C4E] leading-relaxed">{message}</p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                {[
                  { icon: Sparkles, title: '无限目标', desc: '解除冻结与数量限制' },
                  { icon: Leaf, title: '更强引导', desc: '更清晰的成长路径' },
                ].map((f) => (
                  <div
                    key={f.title}
                    className="bg-white border-2 border-[#E8D9C5] rounded-2xl p-4 shadow-sm"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <f.icon className="w-4 h-4 text-[#BF5938]" />
                      <div className="text-xs font-black text-[#4A3728]">{f.title}</div>
                    </div>
                    <div className="text-[10px] font-bold text-[#8B7E74]">{f.desc}</div>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={onClose}
                  className="flex-1 py-4 rounded-2xl bg-white border-2 border-[#D4C5B0] text-[#705C4E] font-black shadow-sm active:scale-[0.99]"
                >
                  稍后再说
                </button>
                <button
                  onClick={onUpgrade}
                  className="flex-[1.25] py-4 rounded-2xl bg-[#BF5938] border-2 border-[#4A3728] text-white font-black shadow-[3px_3px_0px_#4A3728] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[2px_2px_0px_#4A3728] transition-all"
                >
                  升级会员
                </button>
              </div>

              <p className="mt-4 text-[10px] text-[#A1887F] font-bold text-center">
                支付将由 RevenueCat 完成校验与同步
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

