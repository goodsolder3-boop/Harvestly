import { useState } from 'react';
import { Task, View, UserConfig } from '../types';
import { LayoutDashboard, History, Flag, Castle, Wallet, TrendingUp, Mail, Trees, BookOpen, Moon, Star, CheckCircle2, Settings, X, PlusCircle, Trash2, Save, Coins, Coffee, Utensils, ArrowUpCircle, Sparkles, Zap, Target, Code, LineChart, Briefcase, PenTool, CreditCard, Car, Home, MonitorPlay, Music, Cloud, Laptop, Sprout, Cpu, Trophy, Medal, Crown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { getCategoryTitle, getLevelUpRequirement, calculateTaskReward, calculateFinancials, calculateDailyYield } from '../lib/gameLogic';

interface SettlementPageProps {
  tasks: Task[];
  gold: number;
  userConfig: UserConfig;
  financialRecords: any[];
  onUpdateConfig: (config: UserConfig) => void;
  onFinish: () => void;
  onNavigate: (view: View) => void;
  onProfile?: () => void;
  onUpgradeEstate?: () => void;
}

export default function SettlementPage({ tasks, gold, userConfig, financialRecords, onUpdateConfig, onFinish, onNavigate, onProfile, onUpgradeEstate }: SettlementPageProps) {
  const today = new Date();
  const dateStr = `${today.getMonth() + 1}月${today.getDate()}日`;
  const [isConfiguringFinance, setIsConfiguringFinance] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [alwaysConfirm, setAlwaysConfirm] = useState(false);
  const [tempConfig, setTempConfig] = useState<UserConfig>(userConfig);

  const handleFinishClick = () => {
    if (userConfig.skipSettlementConfirm) {
      onFinish();
    } else {
      setShowConfirmDialog(true);
    }
  };

  const handleConfirmFinish = () => {
    if (alwaysConfirm) {
      onUpdateConfig({ ...userConfig, skipSettlementConfirm: true });
    }
    setShowConfirmDialog(false);
    onFinish();
  };

  const addSideHustle = (name: string, income: number) => {
    setTempConfig({
      ...tempConfig,
      sideHustles: [...(tempConfig.sideHustles || []), { id: Math.random().toString(36).substr(2, 9), name, income, category: 'other' }]
    });
  };

  const addLoan = (name: string, amount: number) => {
    setTempConfig({
      ...tempConfig,
      loans: [...(tempConfig.loans || []), { id: Math.random().toString(36).substr(2, 9), name, amount }]
    });
  };

  const addSubscription = (name: string, amount: number, duration: string) => {
    setTempConfig({
      ...tempConfig,
      subscriptions: [...(tempConfig.subscriptions || []), { id: Math.random().toString(36).substr(2, 9), name, amount, duration }]
    });
  };

  return (
    <div className="bg-[#FCF8F2] h-full flex flex-col overflow-hidden font-body">
      <header className="w-full bg-white/60 backdrop-blur-md border-b border-[#BF5938]/5 flex-shrink-0">
        <div className="flex justify-between items-center w-full px-4 py-3 max-w-7xl mx-auto">
          <div className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity" onClick={onProfile}>
            {userConfig.avatar ? (
              userConfig.avatar.startsWith('http') ? (
                <img src={userConfig.avatar} alt="avatar" className="w-8 h-8 rounded-full border border-[#D7CCC8]/50 object-cover bg-white flex-shrink-0" />
              ) : (
                <span className="text-xl flex-shrink-0 leading-none">{userConfig.avatar}</span>
              )
            ) : (
              <History className="text-[#BF5938] w-5 h-5 flex-shrink-0" />
            )}
            <h1 className="font-bold text-sm uppercase tracking-widest text-[#BF5938]">{userConfig.username || '庄园主'} • {userConfig.gameState?.estateLevel || 1}级领地</h1>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 bg-[#BF5938]/10 px-3 py-1 rounded-full border border-[#BF5938]/20">
              <Wallet className="text-[#BF5938] w-4 h-4" />
              <span className="font-bold text-sm text-[#BF5938]">{gold} G</span>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-4 pt-4 no-scrollbar">
        <section className="relative mb-6 flex flex-col items-center text-center">
          <div className="relative w-32 h-32 mb-3">
            <div className="absolute inset-0 bg-[#BF5938]/15 blur-2xl rounded-full"></div>
            <img
              alt="结算钱袋"
              className="relative z-10 w-full h-full object-contain drop-shadow-xl"
              src="https://picsum.photos/seed/bag/200/200"
              referrerPolicy="no-referrer"
            />
          </div>
          <p className="text-[#6D5C52] font-medium text-sm">焦虑入土，稻浪满田</p>
        </section>

        <div className="grid grid-cols-1 gap-4">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#D9C8B9]/30 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-[#BF5938]"></div>
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Wallet className="text-[#BF5938] w-5 h-5" />
              今日粮仓流水
            </h3>
            <div className="space-y-4">
              {/* Income Section */}
              <div className="space-y-2">
                <p className="text-[10px] font-black text-[#A67C52] uppercase tracking-widest">今日入账</p>
                <div className="flex justify-between items-center border-b border-[#F2E8D9] py-1">
                  <span className="text-[#6D5C52] font-medium text-sm">今日专注奖励 (金币)</span>
                  <span className="font-extrabold text-lg text-[#3D2B1F]">+{calculateDailyYield(tasks, userConfig.monthlySalary || 0, userConfig.gameState?.estateLevel || 1, userConfig.gameState?.streakDays || 0).gold} G</span>
                </div>
                <div className="flex justify-between items-center border-b border-[#F2E8D9] py-1">
                  <span className="text-[#6D5C52] font-medium text-sm">平均日工资收益</span>
                  <span className="font-extrabold text-lg text-[#3D2B1F]">¥{Math.round((userConfig.monthlySalary || 0) / 21.75)}</span>
                </div>
              </div>

              {/* Expense Section */}
              <div className="space-y-2 pt-2">
                <p className="text-[10px] font-black text-[#BF5938] uppercase tracking-widest">今日支出流水</p>
                <div className="flex justify-between items-center border-b border-[#F2E8D9] py-1">
                  <span className="text-[#6D5C52] font-medium text-sm">今日实际支出 (记一笔)</span>
                  <div className="flex flex-col items-end">
                    <span className="font-extrabold text-lg text-red-500">-¥{(() => {
                      const today = new Date();
                      return financialRecords.filter(r => {
                        const d = new Date(r.date);
                        return d.getDate() === today.getDate() && d.getMonth() === today.getMonth() && r.type === 'expense';
                      }).reduce((acc, r) => acc + r.amount, 0);
                    })()}</span>
                    <div className="flex flex-wrap gap-1 justify-end max-w-[200px]">
                      {(() => {
                        const today = new Date();
                        return financialRecords
                          .filter(r => {
                            const d = new Date(r.date);
                            return d.getDate() === today.getDate() && d.getMonth() === today.getMonth() && r.type === 'expense';
                          })
                          .map(r => (
                            <span key={r.id} className="text-[10px] bg-red-50 text-red-500 px-1.5 py-0.5 rounded border border-red-100">
                              {r.title || r.category}: ¥{r.amount}
                            </span>
                          ));
                      })()}
                    </div>
                  </div>
                </div>
                <div className="flex justify-between items-center border-b border-[#F2E8D9] py-1">
                  <span className="text-[#6D5C52] font-medium text-sm">平均每日固定支出</span>
                  <span className="font-extrabold text-lg text-red-400">-¥{Math.round(calculateFinancials(userConfig, financialRecords).totalExpenses / 30)}</span>
                </div>
              </div>

              <div className="flex justify-between items-center pt-2">
                <span className="text-[#BF5938] font-bold">最终领地增益</span>
                <div className="flex flex-col items-end">
                  <span className="font-black text-3xl text-[#BF5938] flex items-center gap-2">
                    +{calculateDailyYield(tasks, userConfig.monthlySalary || 0, userConfig.gameState?.estateLevel || 1, userConfig.gameState?.streakDays || 0).gold} G
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div
            onClick={() => alert("🏅 点击了里程碑：你的每一次坚持都在让庄园变得更繁荣！里程碑奖励已存入庄园。")}
            className="bg-[#DDEBCE]/40 p-6 rounded-2xl text-[#1e370a] relative overflow-hidden border border-[#627B44]/10 cursor-pointer hover:border-[#627B44]/30 hover:shadow-md transition-all active:scale-[0.98]"
          >
            <h3 className="text-lg font-bold mb-2 flex items-center gap-2">
              <Flag className="w-5 h-5 text-[#627B44]" /> 达成里程碑
            </h3>
            <div className="mb-4">
              <div className="text-4xl font-black mb-0.5 text-[#627B44]">{tasks.length}</div>
              <div className="text-[#1e370a]/60 font-bold uppercase tracking-widest text-[10px]">今日已完成任务</div>
            </div>
            <div className="bg-white/50 backdrop-blur-md rounded-xl p-3 border border-[#627B44]/10 shadow-sm group hover:bg-white/80 transition-colors">
              <div className="flex items-center gap-2">
                <div className="bg-[#BF5938] p-1.5 rounded-lg shadow-md group-hover:-translate-y-0.5 transition-transform">
                  <Wallet className="text-white w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-base text-[#1e370a]">+50 金币</div>
                  <div className="text-xs opacity-80 text-[#1e370a]">领地运转额外奖励</div>
                </div>
              </div>
            </div>
          </div>

          {/* 人物境界与能力 - 简化版入口 */}
          <div
            onClick={() => onNavigate('character-stats')}
            className="mb-1 bg-gradient-to-r from-[#F4E4D4]/30 to-[#BF5938]/10 p-5 rounded-3xl border border-[#D7CCC8]/50 shadow-sm cursor-pointer hover:shadow-md hover:border-[#BF5938]/30 transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center border border-[#D7CCC8]/60 shadow-sm group-hover:scale-105 transition-transform">
                <Crown className="w-6 h-6 text-[#BF5938]" />
              </div>
              <div>
                <h3 className="text-base font-black text-[#4A3728]">耕作境界・技能树</h3>
                <p className="text-xs font-bold text-[#A67C52] mt-0.5">点击查看技能树、资产目标及资源能力详情</p>
              </div>
            </div>
            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center border border-[#D7CCC8]/60 shadow-sm group-hover:translate-x-1 transition-transform">
              <ArrowUpCircle className="w-5 h-5 text-[#BF5938] rotate-90" />
            </div>
          </div>

          {/* 庄园建设 */}
          <div className="bg-gradient-to-tl from-[#FDF9F0] to-[#F4E4D4] p-5 md:p-6 rounded-3xl border border-[#D7CCC8]/60 shadow-sm mb-1 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#BF5938]/5 rounded-full blur-3xl -mr-10 -mt-10"></div>
            <h3 className="text-sm font-black mb-4 flex items-center gap-2 text-[#BF5938] uppercase tracking-widest relative z-10">
              <Castle className="w-5 h-5 text-[#BF5938]" />
              庄园建设
            </h3>
            <div className="bg-white/90 backdrop-blur-sm p-5 rounded-2xl border border-[#D7CCC8]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10 shadow-sm">
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-black text-[#BF5938]">Lv.{userConfig.gameState?.estateLevel || 1}</span>
                  <span className="text-sm font-bold text-[#8B7E74]">当前领地等级</span>
                </div>
                <p className="text-xs font-bold text-[#8B7E74] mt-1 flex items-center gap-1">
                  <Coins className="w-3.5 h-3.5 text-[#BF5938]" />升级需要: {(userConfig.gameState?.estateLevel || 1) * 1000} G
                </p>
              </div>
              <button
                onClick={onUpgradeEstate}
                disabled={gold < (userConfig.gameState?.estateLevel || 1) * 1000}
                className={cn(
                  "px-5 py-3 rounded-xl text-sm font-black flex items-center justify-center gap-2 transition-all shadow-sm w-full sm:w-auto",
                  gold >= (userConfig.gameState?.estateLevel || 1) * 1000
                    ? "bg-[#BF5938] text-white hover:bg-[#A04A2E] border border-[#BF5938] hover:shadow-md hover:-translate-y-0.5 active:translate-y-0"
                    : "bg-[#FDF9F0] border border-[#D7CCC8]/50 text-[#8B7E74] cursor-not-allowed"
                )}
              >
                <ArrowUpCircle className="w-5 h-5" /> 扩张领地
              </button>
            </div>
          </div>

          {/* 成就记录 */}
          <div className="mb-6 bg-white p-5 rounded-3xl border border-[#D7CCC8]/50 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Trophy className="w-5 h-5 text-[#FBC02D] drop-shadow-sm" />
              <h3 className="text-sm font-black text-[#BF5938] uppercase tracking-widest">丰收年鉴</h3>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {userConfig.gameState?.achievements && userConfig.gameState.achievements.length > 0 ? (
                userConfig.gameState.achievements.map((ach) => (
                  <div key={ach.id} className="bg-[#FDF9F0] p-3 rounded-2xl border border-[#E8D9C5] flex flex-col items-center text-center gap-2">
                    <div className="w-10 h-10 rounded-full bg-[#BF5938]/10 flex items-center justify-center">
                      <Medal className="w-5 h-5 text-[#BF5938]" />
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-[#4A3728]">{ach.title}</h4>
                      <p className="text-[9px] text-[#8B7E74] mt-0.5">{ach.description}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-full text-center py-6 bg-[#FDF9F0] rounded-2xl border border-dashed border-[#E8D9C5]">
                  <p className="text-[#8B7E74] text-xs font-bold">暂未解锁任何成就，继续努力吧！</p>
                </div>
              )}
            </div>
          </div>

          <div className="bg-[#F8F0E6]/50 p-6 rounded-2xl border border-[#D9C8B9]/20">
            <h3 className="text-lg font-bold mb-4 flex items-center justify-between text-[#3D2B1F]">
              <span>今日成就</span>
            </h3>
            <div className="grid grid-cols-1 gap-3">
              {tasks.length > 0 ? (
                tasks.map((task) => (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex flex-col bg-white p-4 rounded-xl border border-[#D9C8B9]/10 shadow-sm gap-2"
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center",
                        task.category === '维护' ? "bg-[#627B44]/10 text-[#627B44]" :
                          task.category === '办公' ? "bg-[#BF5938]/10 text-[#BF5938]" :
                            "bg-[#A67C52]/10 text-[#A67C52]"
                      )}>
                        {task.category === '维护' ? <Trees className="w-5 h-5" /> :
                          task.category === '办公' ? <Mail className="w-5 h-5" /> :
                            <BookOpen className="w-5 h-5" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-base flex items-center gap-1 truncate">
                          {task.title}
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#627B44] flex-shrink-0" />
                        </div>
                        <div className="text-[10px] text-[#6D5C52] flex items-center gap-1">
                          <span>{task.category}</span>
                          <span>•</span>
                          <span>{task.duration}h</span>
                        </div>
                      </div>
                      <div className="text-[#BF5938] font-black text-lg">
                        +{calculateTaskReward(task, userConfig).gold} G
                      </div>
                    </div>

                    {task.evaluation && (
                      <div className="bg-[#FDF6E3] p-2 rounded-lg border border-[#E8D9C5] italic text-xs text-[#705C4E]">
                        “{task.evaluation}”
                      </div>
                    )}
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-8 bg-white rounded-xl border border-dashed border-[#D9C8B9]">
                  <p className="text-[#6D5C52] text-sm font-medium">今日暂无已完成的任务</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 mb-24 flex flex-col items-center gap-4">
          <div className="flex items-center justify-center gap-2 mb-2">
            <input
              type="checkbox"
              id="alwaysConfirmMain"
              checked={alwaysConfirm}
              onChange={(e) => setAlwaysConfirm(e.target.checked)}
              className="w-4 h-4 text-[#BF5938] border-[#BF5938]/20 rounded focus:ring-[#BF5938] cursor-pointer"
            />
            <label htmlFor="alwaysConfirmMain" className="text-xs font-bold text-[#A67C52] cursor-pointer select-none">
              以后不再询问，直接结束工作
            </label>
          </div>

          <button
            onClick={handleFinishClick}
            className="bg-[#BF5938] text-white px-8 py-4 rounded-xl font-black text-lg shadow-lg shadow-[#BF5938]/20 hover:shadow-[#BF5938]/30 transition-all flex items-center gap-2 active:scale-95 group"
          >
            结束今天的工作 🌙
            <Moon className="w-5 h-5 group-hover:rotate-12 transition-transform" />
          </button>

          <p className="text-[#6D5C52] text-xs font-medium italic">“明日自有新种可播。”</p>
        </div>
      </main>

      {/* Confirm Finish Dialog */}
      <AnimatePresence>
        {showConfirmDialog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-[#4A3728]/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-[#FDF9F0] w-full max-w-sm rounded-[2rem] border-2 border-[#D4C5B0] shadow-2xl overflow-hidden flex flex-col p-6"
            >
              <h3 className="text-xl font-black text-[#4A3728] mb-2 text-center">确认结束今天的工作？</h3>
              <p className="text-sm text-[#8B7E74] mb-6 text-center font-bold">
                今天剩余未完成的工作将会自动顺延到明天。
              </p>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowConfirmDialog(false)}
                  className="flex-1 py-3 bg-white text-[#705C4E] border-2 border-[#D4C5B0] rounded-xl font-black text-sm shadow-sm transition-all active:scale-95"
                >
                  取消
                </button>
                <button
                  onClick={handleConfirmFinish}
                  className="flex-1 py-3 bg-[#BF5938] text-white border-2 border-[#4A3728] rounded-xl font-black text-sm shadow-[2px_2px_0px_#4A3728] transition-all active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_#4A3728]"
                >
                  确认结束
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Financial Config Modal (Settlement Theme) */}
      <AnimatePresence>
        {isConfiguringFinance && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-[#4A3728]/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-[#FDF9F0] w-full max-w-lg rounded-[2.5rem] border-2 border-[#D4C5B0] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="p-6 md:p-8 flex-1 overflow-y-auto no-scrollbar space-y-8">
                <div className="flex justify-between items-center mb-2">
                  <div className="space-y-1">
                    <h2 className="text-2xl font-black text-[#4A3728] flex items-center gap-2">
                      <Castle className="w-6 h-6 text-[#BF5938]" /> 庄园财务基建
                    </h2>
                    <p className="text-xs font-bold text-[#8B7E74]">设定领地的基础收入与固定消耗</p>
                  </div>
                  <button
                    onClick={() => setIsConfiguringFinance(false)}
                    className="p-2 hover:bg-[#BF5938]/10 rounded-full transition-colors"
                  >
                    <X className="w-6 h-6 text-[#705C4E]" />
                  </button>
                </div>

                <div className="space-y-4">
                  <label className="text-sm font-black text-[#4A3728] uppercase tracking-widest flex items-center gap-2">
                    <Coins className="w-5 h-5 text-[#BF5938]" /> 每月主业预估收入 (固定薪资)
                  </label>
                  <div className="relative">
                    <span className="absolute left-6 top-1/2 -translate-y-1/2 text-[#A67C52] font-black">¥</span>
                    <input
                      type="number"
                      value={tempConfig.monthlySalary}
                      onChange={(e) => setTempConfig({ ...tempConfig, monthlySalary: parseFloat(e.target.value) || 0 })}
                      className="w-full bg-white border-2 border-[#E8D9C5] rounded-2xl pl-10 pr-6 py-4 focus:border-[#BF5938] outline-none transition-all font-black text-[#4A3728] text-lg"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-black text-[#4A3728] uppercase tracking-widest flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-[#BF5938]" /> 每月副业预估收入
                    </label>
                    <button
                      onClick={() => setTempConfig({
                        ...tempConfig,
                        sideHustles: [...(tempConfig.sideHustles || []), { id: Math.random().toString(36).substr(2, 9), name: '', income: 0, category: 'other' }]
                      })}
                      className="text-xs font-bold bg-white border-2 border-dashed border-[#BF5938]/30 text-[#BF5938] hover:bg-[#BF5938]/5 hover:border-[#BF5938] px-3 py-1.5 rounded-xl transition-all flex items-center gap-1 shadow-sm"
                    >
                      <PlusCircle className="w-4 h-4" /> 新增副业
                    </button>
                  </div>

                  <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                    <button onClick={() => addSideHustle('独立开发', 1000)} className="flex flex-col items-center gap-1 p-2 bg-white border border-[#E8D9C5] rounded-xl hover:border-[#BF5938] hover:bg-[#BF5938]/5 transition-all min-w-[60px]">
                      <Cpu className="w-5 h-5 text-[#4A3728]" />
                      <span className="text-[10px] font-bold text-[#705C4E]">开发</span>
                    </button>
                    <button onClick={() => addSideHustle('股票投资', 500)} className="flex flex-col items-center gap-1 p-2 bg-white border border-[#E8D9C5] rounded-xl hover:border-[#BF5938] hover:bg-[#BF5938]/5 transition-all min-w-[60px]">
                      <TrendingUp className="w-5 h-5 text-[#4A3728]" />
                      <span className="text-[10px] font-bold text-[#705C4E]">股票</span>
                    </button>
                    <button onClick={() => addSideHustle('自媒体写作', 300)} className="flex flex-col items-center gap-1 p-2 bg-white border border-[#E8D9C5] rounded-xl hover:border-[#BF5938] hover:bg-[#BF5938]/5 transition-all min-w-[60px]">
                      <PenTool className="w-5 h-5 text-[#4A3728]" />
                      <span className="text-[10px] font-bold text-[#705C4E]">写作</span>
                    </button>
                    <button onClick={() => addSideHustle('外包兼职', 800)} className="flex flex-col items-center gap-1 p-2 bg-white border border-[#E8D9C5] rounded-xl hover:border-[#BF5938] hover:bg-[#BF5938]/5 transition-all min-w-[60px]">
                      <Briefcase className="w-5 h-5 text-[#4A3728]" />
                      <span className="text-[10px] font-bold text-[#705C4E]">兼职</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {(tempConfig.sideHustles || []).map((hustle, idx) => (
                      <div key={hustle.id || idx} className="bg-white p-4 rounded-2xl border-2 border-[#E8D9C5] space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-black text-[#A67C52] uppercase tracking-widest">副业项目</span>
                          <button
                            onClick={() => {
                              const newHustles = [...(tempConfig.sideHustles || [])];
                              newHustles.splice(idx, 1);
                              setTempConfig({ ...tempConfig, sideHustles: newHustles });
                            }}
                            className="p-1.5 text-[#A1887F] hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <input
                          type="text"
                          placeholder="例如: 写作、设计"
                          value={hustle.name}
                          onChange={(e) => {
                            const newHustles = [...(tempConfig.sideHustles || [])];
                            newHustles[idx] = { ...newHustles[idx], name: e.target.value };
                            setTempConfig({ ...tempConfig, sideHustles: newHustles });
                          }}
                          className="w-full bg-[#FDF9F0] border-none rounded-xl px-4 py-3 outline-none font-black text-[#4A3728] text-base"
                        />
                        <div className="pt-2 border-t border-[#E8D9C5]/50 flex gap-3">
                          <div className="flex-1">
                            <span className="text-xs font-black text-[#A67C52] uppercase tracking-widest block mb-2">预估月收入</span>
                            <div className="relative">
                              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#BF5938] font-black">¥</span>
                              <input
                                type="number"
                                placeholder="0"
                                value={hustle.income || ''}
                                onChange={(e) => {
                                  const newHustles = [...(tempConfig.sideHustles || [])];
                                  newHustles[idx] = { ...newHustles[idx], income: parseFloat(e.target.value) || 0 };
                                  setTempConfig({ ...tempConfig, sideHustles: newHustles });
                                }}
                                className="w-full bg-[#FDF9F0] border-none rounded-xl pl-8 pr-4 py-3 outline-none font-black text-[#BF5938] text-base"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                    {(!tempConfig.sideHustles || tempConfig.sideHustles.length === 0) && (
                      <div className="text-center py-6 bg-white rounded-2xl border-2 border-dashed border-[#E8D9C5]">
                        <p className="text-sm text-[#A1887F] font-bold">暂无副业收入项目</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-sm font-black text-[#4A3728] uppercase tracking-widest flex items-center gap-2">
                    <Coffee className="w-5 h-5 text-[#BF5938]" /> 每日日常消耗 (预估)
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { key: 'breakfast', label: '早餐' },
                      { key: 'lunch', label: '午餐' },
                      { key: 'dinner', label: '晚餐' },
                      { key: 'other', label: '其他零星' }
                    ].map((item) => (
                      <div key={item.key} className="bg-white p-3 rounded-2xl border-2 border-[#E8D9C5]">
                        <span className="text-xs font-black text-[#A67C52] uppercase tracking-widest block mb-2">{item.label}</span>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#BF5938] font-black">¥</span>
                          <input
                            type="number"
                            value={tempConfig.dailyBudgets?.[item.key as keyof typeof tempConfig.dailyBudgets] || 0}
                            onChange={(e) => setTempConfig({
                              ...tempConfig,
                              dailyBudgets: {
                                ...(tempConfig.dailyBudgets || { breakfast: 0, lunch: 0, dinner: 0, other: 0 }),
                                [item.key]: parseFloat(e.target.value) || 0
                              }
                            })}
                            className="w-full bg-[#FDF9F0] border-none rounded-xl pl-8 pr-3 py-2 outline-none font-black text-[#BF5938] text-sm"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-black text-[#4A3728] uppercase tracking-widest flex items-center gap-2">
                      <Wallet className="w-5 h-5 text-[#BF5938]" /> 每月固定消耗 (固定支出)
                    </label>
                    <button
                      onClick={() => setTempConfig({
                        ...tempConfig,
                        fixedExpenses: [...(tempConfig.fixedExpenses || []), { id: Math.random().toString(36).substr(2, 9), name: '', amount: 0, category: '固定支出' }]
                      })}
                      className="text-xs font-bold bg-white border-2 border-dashed border-[#BF5938]/30 text-[#BF5938] hover:bg-[#BF5938]/5 hover:border-[#BF5938] px-3 py-1.5 rounded-xl transition-all flex items-center gap-1 shadow-sm"
                    >
                      <PlusCircle className="w-4 h-4" /> 新增消耗
                    </button>
                  </div>

                  <div className="space-y-3">
                    {(tempConfig.fixedExpenses || []).map((expense, idx) => (
                      <div key={expense.id || idx} className="bg-white p-4 rounded-2xl border-2 border-[#E8D9C5] space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-black text-[#A67C52] uppercase tracking-widest">消耗项目</span>
                          <button
                            onClick={() => {
                              const newExpenses = [...(tempConfig.fixedExpenses || [])];
                              newExpenses.splice(idx, 1);
                              setTempConfig({ ...tempConfig, fixedExpenses: newExpenses });
                            }}
                            className="p-1.5 text-[#A1887F] hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <input
                          type="text"
                          placeholder="例如: 庄园维护费 (房租)"
                          value={expense.name}
                          onChange={(e) => {
                            const newExpenses = [...(tempConfig.fixedExpenses || [])];
                            newExpenses[idx] = { ...newExpenses[idx], name: e.target.value };
                            setTempConfig({ ...tempConfig, fixedExpenses: newExpenses });
                          }}
                          className="w-full bg-[#FDF9F0] border-none rounded-xl px-4 py-3 outline-none font-black text-[#4A3728] text-base"
                        />
                        <div className="pt-2 border-t border-[#E8D9C5]/50">
                          <span className="text-xs font-black text-[#A67C52] uppercase tracking-widest block mb-2">消耗金额</span>
                          <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#BF5938] font-black">¥</span>
                            <input
                              type="number"
                              placeholder="0"
                              value={expense.amount || ''}
                              onChange={(e) => {
                                const newExpenses = [...(tempConfig.fixedExpenses || [])];
                                newExpenses[idx] = { ...newExpenses[idx], amount: parseFloat(e.target.value) || 0 };
                                setTempConfig({ ...tempConfig, fixedExpenses: newExpenses });
                              }}
                              className="w-full bg-[#FDF9F0] border-none rounded-xl pl-8 pr-4 py-3 outline-none font-black text-[#BF5938] text-base"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                    {(!tempConfig.fixedExpenses || tempConfig.fixedExpenses.length === 0) && (
                      <div className="text-center py-6 bg-white rounded-2xl border-2 border-dashed border-[#E8D9C5]">
                        <p className="text-sm text-[#A1887F] font-bold">暂无固定消耗项目</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-black text-[#4A3728] uppercase tracking-widest flex items-center gap-2">
                      <Cloud className="w-5 h-5 text-[#BF5938]" /> 各种软件会员消耗
                    </label>
                    <button
                      onClick={() => setTempConfig({
                        ...tempConfig,
                        subscriptions: [...(tempConfig.subscriptions || []), { id: Math.random().toString(36).substr(2, 9), name: '', amount: 0, duration: '1个月' }]
                      })}
                      className="text-xs font-bold bg-white border-2 border-dashed border-[#BF5938]/30 text-[#BF5938] hover:bg-[#BF5938]/5 hover:border-[#BF5938] px-3 py-1.5 rounded-xl transition-all flex items-center gap-1 shadow-sm"
                    >
                      <PlusCircle className="w-4 h-4" /> 新增会员
                    </button>
                  </div>

                  <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                    <button onClick={() => addSubscription('视频会员', 25, '1个月')} className="flex flex-col items-center gap-1 p-2 bg-white border border-[#E8D9C5] rounded-xl hover:border-[#BF5938] hover:bg-[#BF5938]/5 transition-all min-w-[60px]">
                      <MonitorPlay className="w-5 h-5 text-[#4A3728]" />
                      <span className="text-[10px] font-bold text-[#705C4E]">视频</span>
                    </button>
                    <button onClick={() => addSubscription('音乐会员', 15, '1个月')} className="flex flex-col items-center gap-1 p-2 bg-white border border-[#E8D9C5] rounded-xl hover:border-[#BF5938] hover:bg-[#BF5938]/5 transition-all min-w-[60px]">
                      <Music className="w-5 h-5 text-[#4A3728]" />
                      <span className="text-[10px] font-bold text-[#705C4E]">音乐</span>
                    </button>
                    <button onClick={() => addSubscription('云盘存储', 30, '1个月')} className="flex flex-col items-center gap-1 p-2 bg-white border border-[#E8D9C5] rounded-xl hover:border-[#BF5938] hover:bg-[#BF5938]/5 transition-all min-w-[60px]">
                      <Cloud className="w-5 h-5 text-[#4A3728]" />
                      <span className="text-[10px] font-bold text-[#705C4E]">云盘</span>
                    </button>
                    <button onClick={() => addSubscription('生产力工具', 50, '1个月')} className="flex flex-col items-center gap-1 p-2 bg-white border border-[#E8D9C5] rounded-xl hover:border-[#BF5938] hover:bg-[#BF5938]/5 transition-all min-w-[60px]">
                      <Laptop className="w-5 h-5 text-[#4A3728]" />
                      <span className="text-[10px] font-bold text-[#705C4E]">工具</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {(tempConfig.subscriptions || []).map((sub, idx) => (
                      <div key={sub.id || idx} className="bg-white p-4 rounded-2xl border-2 border-[#E8D9C5] space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-black text-[#A67C52] uppercase tracking-widest">会员项目</span>
                          <button
                            onClick={() => {
                              const newSubs = [...(tempConfig.subscriptions || [])];
                              newSubs.splice(idx, 1);
                              setTempConfig({ ...tempConfig, subscriptions: newSubs });
                            }}
                            className="p-1.5 text-[#A1887F] hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <input
                          type="text"
                          placeholder="例如: 视频会员"
                          value={sub.name}
                          onChange={(e) => {
                            const newSubs = [...(tempConfig.subscriptions || [])];
                            newSubs[idx] = { ...newSubs[idx], name: e.target.value };
                            setTempConfig({ ...tempConfig, subscriptions: newSubs });
                          }}
                          className="w-full bg-[#FDF9F0] border-none rounded-xl px-4 py-3 outline-none font-black text-[#4A3728] text-base"
                        />
                        <div className="pt-2 border-t border-[#E8D9C5]/50 flex gap-3">
                          <div className="flex-1">
                            <span className="text-xs font-black text-[#A67C52] uppercase tracking-widest block mb-2">费用</span>
                            <div className="relative">
                              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#BF5938] font-black">¥</span>
                              <input
                                type="number"
                                placeholder="0"
                                value={sub.amount || ''}
                                onChange={(e) => {
                                  const newSubs = [...(tempConfig.subscriptions || [])];
                                  newSubs[idx] = { ...newSubs[idx], amount: parseFloat(e.target.value) || 0 };
                                  setTempConfig({ ...tempConfig, subscriptions: newSubs });
                                }}
                                className="w-full bg-[#FDF9F0] border-none rounded-xl pl-8 pr-4 py-3 outline-none font-black text-[#BF5938] text-base"
                              />
                            </div>
                          </div>
                          <div className="w-1/3">
                            <span className="text-xs font-black text-[#A67C52] uppercase tracking-widest block mb-2">持续时间</span>
                            <select
                              value={sub.duration}
                              onChange={(e) => {
                                const newSubs = [...(tempConfig.subscriptions || [])];
                                newSubs[idx] = { ...newSubs[idx], duration: e.target.value };
                                setTempConfig({ ...tempConfig, subscriptions: newSubs });
                              }}
                              className="w-full bg-[#FDF9F0] border-none rounded-xl px-4 py-3 outline-none font-black text-[#4A3728] text-base appearance-none"
                            >
                              <option value="1个月">1个月</option>
                              <option value="1季度">1季度</option>
                              <option value="1年">1年</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    ))}
                    {(!tempConfig.subscriptions || tempConfig.subscriptions.length === 0) && (
                      <div className="text-center py-6 bg-white rounded-2xl border-2 border-dashed border-[#E8D9C5]">
                        <p className="text-sm text-[#A1887F] font-bold">暂无软件会员项目</p>
                      </div>
                    )}
                    {(tempConfig.subscriptions || []).length > 0 && (
                      <div className="bg-[#EFE5D1] p-3 rounded-xl border border-[#D7CCC8]/40 flex justify-between items-center">
                        <span className="text-[10px] font-bold text-[#8B7E74] uppercase tracking-wider">总计月度会员费用</span>
                        <span className="text-sm font-black text-[#453C38]">
                          ¥{(tempConfig.subscriptions || []).reduce((acc, sub) => {
                            let monthlyAmount = sub.amount || 0;
                            if (sub.duration === '1年' || sub.duration === '年') monthlyAmount /= 12;
                            else if (sub.duration === '1季度' || sub.duration === '季') monthlyAmount /= 3;
                            return acc + monthlyAmount;
                          }, 0).toFixed(2)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-black text-[#4A3728] uppercase tracking-widest flex items-center gap-2">
                      <CreditCard className="w-5 h-5 text-[#BF5938]" /> 钱庄债务结付
                    </label>
                    <button
                      onClick={() => setTempConfig({
                        ...tempConfig,
                        loans: [...(tempConfig.loans || []), { id: Math.random().toString(36).substr(2, 9), name: '', amount: 0 }]
                      })}
                      className="text-xs font-bold bg-white border-2 border-dashed border-[#BF5938]/30 text-[#BF5938] hover:bg-[#BF5938]/5 hover:border-[#BF5938] px-3 py-1.5 rounded-xl transition-all flex items-center gap-1 shadow-sm"
                    >
                      <PlusCircle className="w-4 h-4" /> 新增债务
                    </button>
                  </div>

                  <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                    <button onClick={() => addLoan('信用卡账单', 2000)} className="flex flex-col items-center gap-1 p-2 bg-white border border-[#E8D9C5] rounded-xl hover:border-[#BF5938] hover:bg-[#BF5938]/5 transition-all min-w-[60px]">
                      <CreditCard className="w-5 h-5 text-[#4A3728]" />
                      <span className="text-[10px] font-bold text-[#705C4E]">信用卡</span>
                    </button>
                    <button onClick={() => addLoan('车贷', 3000)} className="flex flex-col items-center gap-1 p-2 bg-white border border-[#E8D9C5] rounded-xl hover:border-[#BF5938] hover:bg-[#BF5938]/5 transition-all min-w-[60px]">
                      <Car className="w-5 h-5 text-[#4A3728]" />
                      <span className="text-[10px] font-bold text-[#705C4E]">车</span>
                    </button>
                    <button onClick={() => addLoan('房贷', 5000)} className="flex flex-col items-center gap-1 p-2 bg-white border border-[#E8D9C5] rounded-xl hover:border-[#BF5938] hover:bg-[#BF5938]/5 transition-all min-w-[60px]">
                      <Home className="w-5 h-5 text-[#4A3728]" />
                      <span className="text-[10px] font-bold text-[#705C4E]">房</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {(tempConfig.loans || []).map((loan, idx) => (
                      <div key={loan.id || idx} className="bg-white p-4 rounded-2xl border-2 border-[#E8D9C5] space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-black text-[#A67C52] uppercase tracking-widest">单项债务项目</span>
                          <button
                            onClick={() => {
                              const newLoans = [...(tempConfig.loans || [])];
                              newLoans.splice(idx, 1);
                              setTempConfig({ ...tempConfig, loans: newLoans });
                            }}
                            className="p-1.5 text-[#A1887F] hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <input
                          type="text"
                          placeholder="例如: 房贷、车贷"
                          value={loan.name}
                          onChange={(e) => {
                            const newLoans = [...(tempConfig.loans || [])];
                            newLoans[idx] = { ...newLoans[idx], name: e.target.value };
                            setTempConfig({ ...tempConfig, loans: newLoans });
                          }}
                          className="w-full bg-[#FDF9F0] border-none rounded-xl px-4 py-3 outline-none font-black text-[#4A3728] text-base"
                        />
                        <div className="pt-2 border-t border-[#E8D9C5]/50">
                          <span className="text-xs font-black text-[#A67C52] uppercase tracking-widest block mb-2">每月还款额</span>
                          <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#BF5938] font-black">¥</span>
                            <input
                              type="number"
                              placeholder="0"
                              value={loan.amount || ''}
                              onChange={(e) => {
                                const newLoans = [...(tempConfig.loans || [])];
                                newLoans[idx] = { ...newLoans[idx], amount: parseFloat(e.target.value) || 0 };
                                setTempConfig({ ...tempConfig, loans: newLoans });
                              }}
                              className="w-full bg-[#FDF9F0] border-none rounded-xl pl-8 pr-4 py-3 outline-none font-black text-[#BF5938] text-base"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                    {(!tempConfig.loans || tempConfig.loans.length === 0) && (
                      <div className="text-center py-6 bg-white rounded-2xl border-2 border-dashed border-[#E8D9C5]">
                        <p className="text-sm text-[#A1887F] font-bold">暂无钱庄债务项目</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-6 bg-white border-t-2 border-[#D4C5B0]">
                <button
                  onClick={() => {
                    onUpdateConfig(tempConfig);
                    setIsConfiguringFinance(false);
                  }}
                  className="w-full bg-[#BF5938] text-white font-black py-4 rounded-2xl shadow-[4px_4px_0px_#4A3728] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_#4A3728] transition-all flex items-center justify-center gap-2"
                >
                  <Save className="w-5 h-5" /> 确认基建升级
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
