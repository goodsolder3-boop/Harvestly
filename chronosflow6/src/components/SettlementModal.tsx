import { motion } from 'motion/react';
import { Coins, Zap, Sparkles, CheckCircle2, TrendingUp, X } from 'lucide-react';
import { SettlementRecord } from '../types';
import { cn } from '../lib/utils';
import { useEffect } from 'react';
import { playSettlementSound } from '../lib/audio';

interface SettlementModalProps {
  record: SettlementRecord;
  onClose: () => void;
}

export default function SettlementModal({ record, onClose }: SettlementModalProps) {
  useEffect(() => {
    // 延迟播放音效，确保组件已挂载
    const timer = setTimeout(() => {
      playSettlementSound();
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        transition={{ type: 'spring', duration: 0.5 }}
        className="bg-[#FDF6E3] w-full max-w-lg rounded-[2.5rem] p-6 md:p-10 border-[8px] md:border-[12px] border-[#4A3728] shadow-2xl relative overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 背景纹理 */}
        <div className="absolute inset-0 opacity-[0.05] pointer-events-none" 
             style={{ backgroundImage: 'radial-gradient(#4A3728 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
        
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 bg-[#4A3728] text-[#D4C5B0] rounded-full hover:bg-[#BF5938] transition-colors z-30"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6 md:mb-8 relative z-10">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
            className="inline-flex items-center justify-center w-20 h-20 md:w-24 md:h-24 bg-[#606C38] rounded-3xl mb-4 md:mb-6 border-4 border-[#4A3728] shadow-lg relative"
          >
            <Sparkles className="w-10 h-10 md:w-12 md:h-12 text-white" />
            
            {/* 循环漂浮的金币和星光 */}
            {[1, 2, 3].map((i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 0 }}
                animate={{ opacity: [0, 1, 0], y: -60, x: (i - 2) * 40 }}
                transition={{ 
                  delay: 0.5 + (i * 0.2), 
                  duration: 2, 
                  repeat: Infinity, 
                  repeatDelay: 0.5,
                  ease: "easeOut"
                }}
                className="absolute pointer-events-none"
              >
                {i === 2 ? (
                  <Coins className="w-5 h-5 md:w-6 md:h-6 text-yellow-400 fill-yellow-400 shadow-sm" />
                ) : (
                  <Sparkles className="w-4 h-4 md:w-5 md:h-5 text-yellow-200" />
                )}
              </motion.div>
            ))}
          </motion.div>
          
          <h2 className="text-3xl md:text-4xl font-black text-[#4A3728] tracking-tighter mb-1">今日大丰收</h2>
          <div className="text-[#8B7E74] font-bold tracking-widest uppercase text-[10px] md:text-xs">
            {record.date}
          </div>
        </div>

        <div className="space-y-3 md:space-y-4 relative z-10">
          {/* 任务统计 */}
          <div className="flex items-center justify-between bg-white/60 p-4 md:p-5 rounded-2xl border-2 border-[#D4C5B0]/50">
            <div className="flex items-center gap-3 md:gap-4">
              <div className="w-10 h-10 md:w-12 md:h-12 bg-[#F4E4D4] rounded-xl flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 md:w-6 md:h-6 text-[#BF5938]" />
              </div>
              <div>
                <h4 className="text-[#8B7E74] text-[9px] md:text-[10px] font-black uppercase tracking-widest">播种的任务</h4>
                <p className="text-[#4A3728] font-black text-base md:text-lg">收割了 {record.tasksCompleted} 项</p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-[#606C38] font-black text-xl md:text-2xl">+{Math.round(record.totalXpEarned)}</span>
              <p className="text-[#8B7E74] text-[9px] md:text-[10px] font-bold">XP</p>
            </div>
          </div>

          {/* 收益统计 */}
          <div className="flex items-center justify-between bg-white/60 p-4 md:p-5 rounded-2xl border-2 border-[#D4C5B0]/50">
            <div className="flex items-center gap-3 md:gap-4">
              <div className="w-10 h-10 md:w-12 md:h-12 bg-[#F4E4D4] rounded-xl flex items-center justify-center">
                <Coins className="w-5 h-5 md:w-6 md:h-6 text-[#BF5938]" />
              </div>
              <div>
                <h4 className="text-[#8B7E74] text-[9px] md:text-[10px] font-black uppercase tracking-widest">今日盈余</h4>
                <p className="text-[#4A3728] font-black text-base md:text-lg">
                  ¥{((record.dailySalary + record.sideIncome) - (record.dailyExpenses || 0)).toFixed(2)}
                </p>
                <p className="text-[#8B7E74] text-[9px] mt-0.5">
                  收入 ¥{(record.dailySalary + record.sideIncome).toFixed(0)} | 支出 ¥{(record.dailyExpenses || 0).toFixed(0)}
                </p>
              </div>
            </div>
            <div className="text-right">
              <span className={cn(
                "font-black text-xl md:text-2xl",
                record.totalGoldEarned >= 0 ? "text-[#BF5938]" : "text-red-500"
              )}>
                {record.totalGoldEarned > 0 ? '+' : ''}{Math.round(record.totalGoldEarned)}
              </span>
              <p className="text-[#8B7E74] text-[9px] md:text-[10px] font-bold">金币</p>
            </div>
          </div>

          {/* 肥力统计 */}
          <div className="flex items-center justify-between bg-white/60 p-4 md:p-5 rounded-2xl border-2 border-[#D4C5B0]/50">
            <div className="flex items-center gap-3 md:gap-4">
              <div className="w-10 h-10 md:w-12 md:h-12 bg-[#F4E4D4] rounded-xl flex items-center justify-center">
                <TrendingUp className="w-5 h-5 md:w-6 md:h-6 text-[#606C38]" />
              </div>
              <div>
                <h4 className="text-[#8B7E74] text-[9px] md:text-[10px] font-black uppercase tracking-widest">土地肥力</h4>
                <p className="text-[#4A3728] font-black text-base md:text-lg">评分: {record.smartScore}</p>
              </div>
            </div>
            <div className="flex gap-0.5 md:gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Sparkles 
                  key={star} 
                  className={cn(
                    "w-3 h-3 md:w-4 md:h-4",
                    record.smartScore >= star * 20 ? "text-[#BF5938] fill-[#BF5938]" : "text-[#D4C5B0]"
                  )} 
                />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 md:mt-10 text-center relative z-10">
          <p className="text-[#705C4E] italic font-bold text-xs md:text-sm mb-6 md:mb-8">“辛勤劳作的一天结束了，明日自有新种可播。”</p>
          <button
            onClick={onClose}
            className="w-full bg-[#4A3728] text-[#FDF6E3] py-4 md:py-5 rounded-2xl font-black text-lg md:text-xl shadow-xl hover:bg-[#3E2723] active:scale-95 transition-all border-b-4 border-[#2D1B10]"
          >
            进入梦乡 💤
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
