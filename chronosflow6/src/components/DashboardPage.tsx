import { useState } from 'react';
import { Goal, View, AssetGoal, FinancialRecord, UserConfig } from '../types';
import type { UserStatus } from '../vip/types';
import { LayoutDashboard, CalendarDays, Trophy, Castle, Filter, PlusCircle, Laptop, Terminal, TrendingUp, Calendar, Dumbbell, Wallet, Leaf, Coins, Zap, Trash2, X, Save, Settings, BookOpen, Clock, AlertCircle, Target, Sprout, Flag, Coffee, ShoppingBag, Car, Gamepad2, MoreHorizontal, Cpu, PenTool, Briefcase, MonitorPlay, Music, Home, CreditCard, Cloud } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { calculateReward, calculateFinancials } from '../lib/gameLogic';
import { checkPermission } from '../vip/permissions';
import { isExpired } from '../vip/time';

interface DashboardPageProps {
  goals: Goal[];
  assetGoals: AssetGoal[];
  financialRecords: FinancialRecord[];
  userConfig: UserConfig;
  userStatus: UserStatus;
  energy: number;
  gold: number;
  onNavigate: (view: View) => void;
  onProfile?: () => void;
  onRequestUpgrade: (message: string) => void;
  onAddAssetGoal: (goal: AssetGoal) => void;
  onAddGoal?: (goal: Goal) => void;
  onDeleteAssetGoal: (id: string) => void;
  onUpdateAssetGoal: (goal: AssetGoal) => void;
  onAddFinancialRecord: (record: FinancialRecord) => void;
  onUpdateConfig: (config: UserConfig) => void;
  onUpdateGoal: (goal: Goal) => void;
  onEditGoal: (goal: Goal | AssetGoal) => void;
}

export default function DashboardPage({
  goals,
  assetGoals,
  financialRecords,
  userConfig,
  userStatus,
  energy,
  gold,
  onNavigate,
  onProfile,
  onRequestUpgrade,
  onAddAssetGoal,
  onAddGoal,
  onDeleteAssetGoal,
  onUpdateAssetGoal,
  onAddFinancialRecord,
  onUpdateConfig,
  onUpdateGoal,
  onEditGoal
}: DashboardPageProps) {
  const today = new Date();
  const dateStr = `${today.getMonth() + 1}月${today.getDate()}日`;

  const [isAddingAsset, setIsAddingAsset] = useState(false);
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | AssetGoal | null>(null);
  const [focusedSection, setFocusedSection] = useState<'basic' | 'attributes' | null>(null);
  const [isAddingExpense, setIsAddingExpense] = useState(false);
  const [isConfiguringFinance, setIsConfiguringFinance] = useState(false);
  const [isShowingMilestones, setIsShowingMilestones] = useState(false);
  const [newExpense, setNewExpense] = useState({ amount: 0, category: '日常', note: '', title: '' });

  const [tempConfig, setTempConfig] = useState<UserConfig>(userConfig);

  const addSideHustle = (name: string, income: number) => {
    setTempConfig({
      ...tempConfig,
      sideHustles: [...(tempConfig.sideHustles || []), { id: Math.random().toString(36).substr(2, 9), name, income, category: 'other' }]
    });
  };

  const addSubscription = (name: string, amount: number, duration: string) => {
    setTempConfig({
      ...tempConfig,
      subscriptions: [...(tempConfig.subscriptions || []), { id: Math.random().toString(36).substr(2, 9), name, amount, duration }]
    });
  };

  const addLoan = (name: string, amount: number) => {
    setTempConfig({
      ...tempConfig,
      loans: [...(tempConfig.loans || []), { id: Math.random().toString(36).substr(2, 9), name, amount }]
    });
  };

  const { totalIncome, totalExpenses, surplus } = calculateFinancials(userConfig, financialRecords);

  const [newAsset, setNewAsset] = useState<Partial<AssetGoal>>({
    title: '',
    targetAmount: 0,
    currentAmount: 0,
    unit: '元',
    deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    category: '资产目标',
    urgency: 'not-urgent-important',
    resourceType: '金钱',
    duration: 1
  });

  const [newTask, setNewTask] = useState<Partial<AssetGoal>>({
    title: '',
    targetAmount: 0,
    currentAmount: 0,
    unit: '课时',
    deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    category: '任务量',
    urgency: 'not-urgent-important',
    resourceType: '学习',
    duration: 1
  });

  const [assetErrors, setAssetErrors] = useState<Record<string, string>>({});
  const [taskErrors, setTaskErrors] = useState<Record<string, string>>({});
  const [durationUnit, setDurationUnit] = useState<'days' | 'months'>('days');
  const [customUnit, setCustomUnit] = useState('');
  const errors = isAddingTask ? taskErrors : assetErrors;

  const premiumActive = userStatus.isVIP || !isExpired(userStatus.trialEndsAt);

  const handleAddExpense = () => {
    if (newExpense.amount <= 0) return;
    onAddFinancialRecord({
      id: Math.random().toString(36).substr(2, 9),
      type: 'expense',
      amount: newExpense.amount,
      category: newExpense.category,
      date: new Date().toISOString(),
      title: newExpense.title,
      note: newExpense.note
    });
    setIsAddingExpense(false);
    setNewExpense({ amount: 0, category: '日常', note: '', title: '' });
  };

  const handleAddAsset = () => {
    const newErrors: Record<string, string> = {};
    if (!newAsset.title) newErrors.title = "请填写目标名称";
    if (!newAsset.targetAmount || newAsset.targetAmount <= 0) newErrors.targetAmount = "请填写有效的目标数量/金额";

    if (Object.keys(newErrors).length > 0) {
      setAssetErrors(newErrors);
      return;
    }
    setAssetErrors({});

    const durationInHours = (newAsset.duration || 0) * (durationUnit === 'days' ? 24 : 720);

    if (editingGoal && 'targetAmount' in editingGoal) {
      onUpdateAssetGoal({ ...editingGoal, ...newAsset, duration: durationInHours } as AssetGoal);
      setEditingGoal(null);
    } else {
      onAddAssetGoal({ ...newAsset as AssetGoal, duration: durationInHours, id: Math.random().toString(36).substr(2, 9) });
    }

    setIsAddingAsset(false);
    setNewAsset({ title: '', targetAmount: 0, currentAmount: 0, unit: '元', deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], category: '资产目标', urgency: 'not-urgent-important', resourceType: '金钱', duration: 1 });
  };

  const handleAddTask = () => {
    const newErrors: Record<string, string> = {};
    if (!newTask.title) newErrors.title = "请填写目标名称";
    if (!newTask.targetAmount || newTask.targetAmount <= 0) newErrors.targetAmount = "请填写有效的目标数量/金额";

    if (Object.keys(newErrors).length > 0) {
      setTaskErrors(newErrors);
      return;
    }
    setTaskErrors({});

    const durationInHours = (newTask.duration || 0) * (durationUnit === 'days' ? 24 : 720);

    if (editingGoal && !('targetAmount' in editingGoal)) {
      onUpdateGoal({ ...editingGoal, ...newTask, duration: durationInHours } as Goal);
      setEditingGoal(null);
    } else if (onAddGoal) {
      onAddGoal({
        id: Math.random().toString(36).substr(2, 9),
        title: newTask.title!,
        progress: 0,
        target: newTask.targetAmount!,
        current: 0,
        daysLeft: newTask.duration || 1,
        dailyRequirement: `每日 ${(newTask.targetAmount! / (newTask.duration || 1)).toFixed(1)} ${newTask.unit}`,
        category: '任务量',
        urgency: newTask.urgency!,
        type: 'task',
        resource: { type: newTask.resourceType!, value: newTask.targetAmount!, unit: newTask.unit! }
      });
    }

    setIsAddingTask(false);
    setNewTask({ title: '', targetAmount: 0, currentAmount: 0, unit: '课时', deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], category: '任务量', urgency: 'not-urgent-important', resourceType: '学习', duration: 1 });
  };

  const openEditModal = (goal: Goal | AssetGoal) => {
    if (!premiumActive && (goal as any).isFrozen) {
      onRequestUpgrade('试用已结束：第 11 个及以后目标已被冻结。升级会员可立即解冻并继续编辑。');
      return;
    }
    setEditingGoal(goal);
    const isAsset = 'targetAmount' in goal;
    const data = {
      title: goal.title,
      targetAmount: 'targetAmount' in goal ? goal.targetAmount : 100,
      currentAmount: 'currentAmount' in goal ? goal.currentAmount : goal.progress,
      unit: 'unit' in goal ? goal.unit : '%',
      deadline: 'deadline' in goal ? goal.deadline : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      category: goal.category,
      urgency: goal.urgency,
      resourceType: 'resourceType' in goal ? goal.resourceType : '金钱',
      duration: 'duration' in goal && goal.duration ? (goal.duration >= 720 ? goal.duration / 720 : goal.duration / 24) : 1
    };
    if (isAsset) {
      setNewAsset(data);
      setAssetErrors({});
      setIsAddingAsset(true);
    } else {
      setNewTask(data);
      setTaskErrors({});
      setIsAddingTask(true);
    }
    setDurationUnit('duration' in goal && goal.duration && goal.duration >= 720 ? 'months' : 'days');
  };

  const calculateDailyRequirement = (goal: AssetGoal) => {
    const today = new Date();
    const deadline = new Date(goal.deadline);
    const diffTime = deadline.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays <= 0) return { days: 0, daily: 0 };

    const remainingAmount = goal.targetAmount - goal.currentAmount;
    return {
      days: diffDays,
      daily: remainingAmount / diffDays,
    };
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent-important': return '#BF5938';
      case 'not-urgent-important': return '#606C38';
      case 'urgent-not-important': return '#FBC02D';
      case 'not-urgent-not-important': return '#D7CCC8';
      default: return '#BF5938';
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'urgent-important': return '紧急重要';
      case 'not-urgent-important': return '重要不紧急';
      case 'urgent-not-important': return '紧急不重要';
      case 'not-urgent-not-important': return '不紧急不重要';
      default: return '普通';
    }
  };

  // Computed helpers so the shared modal JSX always targets the correct state
  const currentGoalData = isAddingTask ? newTask : newAsset;
  const setCurrentGoalData = isAddingTask
    ? (val: Partial<AssetGoal>) => setNewTask(val)
    : (val: Partial<AssetGoal>) => setNewAsset(val);

  return (
    <div className="bg-[#FDF9F0] h-full flex flex-col overflow-hidden">
      <header className="w-full bg-[#FDF9F0]/90 backdrop-blur-md border-b border-[#D7CCC8]/30 flex-shrink-0">
        <div className="flex justify-between items-center w-full px-4 py-3 max-w-7xl mx-auto">
          <div className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity" onClick={onProfile}>
            {userConfig.avatar ? (
              userConfig.avatar.startsWith('http') ? (
                <img src={userConfig.avatar} alt="avatar" className="w-8 h-8 rounded-full border border-[#D7CCC8]/50 object-cover bg-white flex-shrink-0" />
              ) : (
                <span className="text-xl flex-shrink-0 leading-none">{userConfig.avatar}</span>
              )
            ) : (
              <Leaf className="text-[#BF5938] w-5 h-5 flex-shrink-0" />
            )}
            <span className="font-bold text-sm uppercase tracking-widest text-[#BF5938]">{userConfig.username || '庄园主'} • {userConfig.gameState?.estateLevel || 1}级领地</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigate('manual')}
              className="p-2 hover:bg-[#BF5938]/10 rounded-full transition-colors"
              title="游戏设定说明"
            >
              <BookOpen className="text-[#BF5938] w-5 h-5" />
            </button>
            <div className="flex items-center bg-[#EFE5D1] px-2 py-1 rounded-full border border-[#D7CCC8]/20">
              <TrendingUp className="text-[#BF5938] w-3.5 h-3.5 mr-1" />
              <span className="font-bold text-[#453C38] text-xs">{energy}</span>
            </div>
            <div className="flex items-center gap-1 text-[#BF5938] text-xs font-bold">
              <Wallet className="w-4 h-4" />
              <span>{gold} G</span>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto no-scrollbar px-4 pt-4 max-w-7xl mx-auto w-full space-y-6 pb-24">
        {/* Overview Section */}
        <div className="space-y-4">
          <div className="bg-[#BF5938] text-white rounded-3xl p-6 shadow-xl relative overflow-hidden">
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-4">
                <h4 className="text-lg font-black">庄园财富总额</h4>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-white/70 text-[10px] font-bold uppercase tracking-widest">月度盈余</p>
                  <p className="text-2xl font-black">¥{surplus.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-white/70 text-[10px] font-bold uppercase tracking-widest">总收入</p>
                  <p className="text-xl font-bold">¥{totalIncome.toLocaleString()}</p>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-white/20 flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <div className="flex flex-col">
                    <p className="text-white/70 text-[10px] font-bold uppercase tracking-widest">本月支出</p>
                    <p className="text-xl font-bold">¥{totalExpenses.toLocaleString()}</p>
                  </div>
                  <button
                    onClick={() => setIsAddingExpense(true)}
                    className="bg-white text-[#BF5938] hover:bg-white/90 px-6 py-3 rounded-2xl text-sm font-black shadow-lg transition-all transform hover:scale-105 active:scale-95 flex items-center gap-2"
                  >
                    <PlusCircle className="w-4 h-4" />
                    记一笔
                  </button>
                </div>
              </div>
            </div>
            <div className="absolute -right-8 -bottom-8 opacity-10">
              <Castle className="w-32 h-32" />
            </div>
          </div>

          {/* Level and Experience Progress */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#D7CCC8]/50">
            <div className="flex justify-between items-end mb-2">
              <div>
                <h4 className="text-sm font-black text-[#4A3728] flex items-center gap-2">
                  <Castle className="w-4 h-4 text-[#BF5938]" />
                  {userConfig.gameState?.estateLevel || 1}级领地
                </h4>
                <p className="text-[10px] font-bold text-[#8B7E74] mt-0.5">连续耕耘: {userConfig.gameState?.streakDays || 0} 天</p>
              </div>
              <span className="text-xs font-black text-[#BF5938]">
                {userConfig.gameState?.currentExp || 0} / {userConfig.gameState?.nextLevelExp || 1000} EXP
              </span>
            </div>
            <div className="h-3 w-full bg-[#E5D9C2] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#BF5938] rounded-full transition-all duration-500 relative"
                style={{ width: `${Math.min(((userConfig.gameState?.currentExp || 0) / (userConfig.gameState?.nextLevelExp || 1000)) * 100, 100)}%` }}
              >
                <div className="absolute top-0 right-0 bottom-0 left-0 bg-white/20 w-full h-full" style={{ backgroundImage: 'linear-gradient(45deg, rgba(255,255,255,0.15) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.15) 50%, rgba(255,255,255,0.15) 75%, transparent 75%, transparent)', backgroundSize: '1rem 1rem' }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Financial Planning Section */}
        <section
          onClick={() => setIsConfiguringFinance(true)}
          className="mb-6 bg-white border-2 border-[#BF5938]/20 rounded-2xl p-5 shadow-sm cursor-pointer hover:border-[#BF5938]/50 hover:shadow-md transition-all group relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 bg-[#BF5938] text-white text-xs font-black px-4 py-1.5 rounded-bl-[1.5rem] z-10 flex items-center gap-1.5 shadow-sm">
            <Settings className="w-3.5 h-3.5 group-hover:rotate-90 transition-transform" /> 点击配置
          </div>
          <div className="flex items-center gap-2 mb-4">
            <Castle className="text-[#BF5938] w-5 h-5" />
            <h3 className="font-bold text-base text-[#4A3728]">庄园财务基建</h3>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#FDF9F0] p-3 rounded-xl border border-[#E8D9C5]">
              <span className="text-[10px] font-black text-[#A67C52] uppercase tracking-widest block mb-1">每月主业预估收入</span>
              <div className="font-black text-[#BF5938] text-lg">¥{userConfig.monthlySalary}</div>
            </div>
            <div className="bg-[#FDF9F0] p-3 rounded-xl border border-[#E8D9C5]">
              <span className="text-[10px] font-black text-[#A67C52] uppercase tracking-widest block mb-1">每月副业预估收入</span>
              <div className="font-black text-[#BF5938] text-lg">¥{(userConfig.sideHustles || []).reduce((acc, h) => acc + h.income, 0)}</div>
            </div>
            <div className="bg-[#FDF9F0] p-3 rounded-xl border border-[#E8D9C5]">
              <span className="text-[10px] font-black text-[#A67C52] uppercase tracking-widest block mb-1">每月固定消耗</span>
              <div className="font-black text-[#6D5C52] text-lg">¥{(userConfig.fixedExpenses || []).reduce((acc, exp) => acc + exp.amount, 0)}</div>
            </div>
            <div className="bg-[#FDF9F0] p-3 rounded-xl border border-[#E8D9C5]">
              <span className="text-[10px] font-black text-[#A67C52] uppercase tracking-widest block mb-1">每日日常消耗</span>
              <div className="font-black text-[#6D5C52] text-lg">¥{
                (userConfig.dailyBudgets?.breakfast || 0) +
                (userConfig.dailyBudgets?.lunch || 0) +
                (userConfig.dailyBudgets?.dinner || 0) +
                (userConfig.dailyBudgets?.other || 0)
              }</div>
            </div>
            <div className="bg-[#FDF9F0] p-3 rounded-xl border border-[#E8D9C5]">
              <span className="text-[10px] font-black text-[#A67C52] uppercase tracking-widest block mb-1">每月软件会员</span>
              <div className="font-black text-[#6D5C52] text-lg">
                ¥{calculateFinancials(userConfig).subscriptionsTotal.toFixed(2)}
              </div>
            </div>
            <div className="bg-[#FDF9F0] p-3 rounded-xl border border-[#E8D9C5]">
              <span className="text-[10px] font-black text-[#A67C52] uppercase tracking-widest block mb-1">钱庄债务结付</span>
              <div className="font-black text-[#6D5C52] text-lg">
                ¥{calculateFinancials(userConfig).loansTotal}
              </div>
            </div>
          </div>
        </section>

        {/* Upcoming Harvest Move */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-[#D7CCC8]/50 mb-6">
          <h4 className="text-sm font-bold text-[#453C38] mb-4">即将收获</h4>
          <div className="space-y-4">
            {goals.slice(0, 2).map(g => (
              <div key={g.id} className="flex items-center gap-2 -ml-1">
                <div className="flex-shrink-0 w-5 h-5 rounded-full bg-white border border-[#D7CCC8]/30 flex items-center justify-center">
                  <Calendar className="text-[#BF5938] w-2.5 h-2.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-[#453C38] text-xs truncate leading-tight" title={g.title}>{g.title}</p>
                  <p className="text-[9px] text-[#8B7E74] font-medium">{g.daysLeft}天 • {g.progress}%</p>
                </div>
              </div>
            ))}
            {goals.length === 0 && (
              <div className="text-center py-4 bg-gray-50 rounded-xl">
                <p className="text-[#8B7E74] text-xs font-bold">暂无即将收获的目标</p>
              </div>
            )}
          </div>
        </div>

        {/* Assets Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-black text-[#BF5938] uppercase tracking-widest">资产目标 ({assetGoals.length})</h4>
          </div>
          <div className="space-y-3">
            {assetGoals.length === 0 && (
              <div className="bg-white/50 rounded-2xl p-6 border-2 border-dashed border-[#D7CCC8] text-center">
                <p className="text-[#8B7E74] text-xs font-bold">暂无资产目标</p>
              </div>
            )}
            {assetGoals.map((goal) => {
              const { days, daily } = calculateDailyRequirement(goal);
              const progress = (goal.currentAmount / goal.targetAmount) * 100;
              return (
                <div
                  key={goal.id}
                  onClick={() => openEditModal(goal)}
                  className={cn(
                    "bg-white rounded-2xl p-4 shadow-sm border border-[#D7CCC8]/50 relative overflow-hidden cursor-pointer hover:shadow-md hover:border-[#BF5938]/30 transition-all",
                    !premiumActive && goal.isFrozen && "opacity-60 grayscale-[0.35]"
                  )}
                >
                  {!premiumActive && goal.isFrozen && (
                    <div className="absolute top-3 right-3 px-2 py-1 rounded-full bg-[#4A3728] text-[#FDF6E3] text-[10px] font-black border border-[#4A3728] shadow-sm">
                      🔒 已冻结
                    </div>
                  )}
                  <div className="absolute top-0 left-0 w-1.5 h-full" style={{ backgroundColor: getPriorityColor(goal.urgency) }}></div>
                  <div className="flex justify-between items-center mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#F4E4D4] flex items-center justify-center">
                        {goal.resourceType === '金钱' ? <Coins className="text-[#BF5938] w-5 h-5" /> : <Zap className="text-[#6B8E23] w-5 h-5" />}
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-[#453C38]">{goal.title}</h3>
                        <p className="text-[9px] text-[#8B7E74] font-bold uppercase tracking-wider">{goal.category}</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="text-lg font-black text-[#BF5938]">{progress.toFixed(0)}%</span>
                      <span className="text-[10px] font-bold text-[#BF5938]/70 flex items-center gap-0.5">
                        <Coins className="w-3 h-3" /> +{calculateReward(goal.duration || 1, goal.urgency, goal.category, 0, userConfig).gold} G (预估)
                      </span>
                    </div>
                  </div>
                  <div className="h-2 w-full bg-[#E5D9C2] rounded-full overflow-hidden mb-3">
                    <div className="h-full bg-[#BF5938] rounded-full" style={{ width: `${Math.min(progress, 100)}%` }}></div>
                  </div>
                  <div className="flex justify-between text-[10px] font-bold text-[#8B7E74]">
                    <span>收获日期: {goal.deadline}</span>
                    <span>每日需 {daily.toFixed(1)} {goal.unit}</span>
                  </div>
                </div>
              );
            })}

            <button
              onClick={() => {
                const d = checkPermission('AssetGoalLimit2', userStatus, { assetGoals });
                if (!d.ok) {
                  const denied = d as Exclude<typeof d, { ok: true }>;
                  onRequestUpgrade(denied.message);
                  return;
                }
                setNewAsset({ title: '', targetAmount: 0, currentAmount: 0, unit: '元', deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], category: '资产目标', urgency: 'not-urgent-important', resourceType: '金钱', duration: 1 });
                setAssetErrors({});
                setIsAddingAsset(true);
              }}
              className="w-full bg-white border-2 border-dashed border-[#BF5938]/30 text-[#BF5938] hover:bg-[#BF5938]/5 hover:border-[#BF5938] py-4 rounded-2xl font-black flex items-center justify-center gap-2 transition-all shadow-sm"
            >
              <PlusCircle className="w-5 h-5" /> 添加新资产目标
            </button>
          </div>
        </div>

        {/* Tasks Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-black text-[#BF5938] uppercase tracking-widest">任务目标 ({goals.length})</h4>
          </div>
          <div className="space-y-3">
            {goals.map((goal) => (
              <div
                key={goal.id}
                onClick={() => openEditModal(goal)}
                className={cn(
                  "bg-white rounded-2xl p-4 shadow-sm border border-[#D7CCC8]/50 relative overflow-hidden cursor-pointer hover:shadow-md hover:border-[#BF5938]/30 transition-all",
                  !premiumActive && goal.isFrozen && "opacity-60 grayscale-[0.35]"
                )}
              >
                {!premiumActive && goal.isFrozen && (
                  <div className="absolute top-3 right-3 px-2 py-1 rounded-full bg-[#4A3728] text-[#FDF6E3] text-[10px] font-black border border-[#4A3728] shadow-sm">
                    🔒 已冻结
                  </div>
                )}
                <div className="absolute top-0 left-0 w-1.5 h-full" style={{ backgroundColor: getPriorityColor(goal.urgency) }}></div>
                <div className="flex justify-between items-center mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#E8F0D1] flex items-center justify-center">
                      {goal.type === 'financial' ? <Laptop className="text-[#BF5938] w-5 h-5" /> : <Terminal className="text-[#6B8E23] w-5 h-5" />}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#453C38]">{goal.title}</h3>
                      <p className="text-[9px] text-[#8B7E74] font-bold uppercase tracking-wider">{goal.category}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-lg font-black text-[#6B8E23]">{goal.progress}%</span>
                    <span className="text-[10px] font-bold text-[#BF5938]/70 flex items-center gap-0.5">
                      <Coins className="w-3 h-3" /> +{calculateReward(1, goal.urgency, goal.category, 0, userConfig).gold} G (预估)
                    </span>
                  </div>
                </div>
                <div className="h-2 w-full bg-[#E5D9C2] rounded-full overflow-hidden mb-3">
                  <div className="h-full bg-[#6B8E23] rounded-full" style={{ width: `${goal.progress}%` }}></div>
                </div>
                <div className="flex justify-between text-[10px] font-bold text-[#8B7E74]">
                  <span>收获日期: {goal.deadline}</span>
                  <span>{goal.dailyRequirement}</span>
                </div>
              </div>
            ))}

            <button
              onClick={() => {
                const d = checkPermission('TaskGoalLimit2', userStatus, { goals });
                if (!d.ok) {
                  const denied = d as Exclude<typeof d, { ok: true }>;
                  onRequestUpgrade(denied.message);
                  return;
                }
                setNewTask({ title: '', targetAmount: 0, currentAmount: 0, unit: '课时', deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], category: '任务量', urgency: 'not-urgent-important', resourceType: '学习', duration: 1 });
                setTaskErrors({});
                setIsAddingTask(true);
              }}
              className="w-full bg-white border-2 border-dashed border-[#6B8E23]/30 text-[#6B8E23] hover:bg-[#6B8E23]/5 hover:border-[#6B8E23] py-4 rounded-2xl font-black flex items-center justify-center gap-2 transition-all shadow-sm"
            >
              <PlusCircle className="w-5 h-5" /> 添加新任务目标
            </button>
          </div>
        </div>
      </main>

      <AnimatePresence>
        {isAddingExpense && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-[#4A3728]/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-[#FDF9F0] w-full max-w-md rounded-[2.5rem] border-2 border-[#D4C5B0] shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="p-6 md:p-8 flex-1 overflow-y-auto no-scrollbar space-y-6">
                <div className="flex justify-between items-center mb-2">
                  <div className="space-y-1">
                    <h2 className="text-2xl font-black text-[#4A3728] flex items-center gap-2">
                      <Coins className="w-6 h-6 text-[#BF5938]" /> 记一笔
                    </h2>
                    <p className="text-xs font-bold text-[#8B7E74]">记录领地的一笔新开销</p>
                  </div>
                  <button onClick={() => setIsAddingExpense(false)} className="p-2 hover:bg-[#BF5938]/10 rounded-full transition-colors">
                    <X className="w-6 h-6 text-[#705C4E]" />
                  </button>
                </div>

                <div className="space-y-4">
                  <label className="text-sm font-black text-[#4A3728] uppercase tracking-widest flex items-center gap-2">
                    金额
                  </label>
                  <div className="relative">
                    <span className="absolute left-6 top-1/2 -translate-y-1/2 text-[#A67C52] font-black">¥</span>
                    <input
                      type="number"
                      value={newExpense.amount || ''}
                      onChange={(e) => setNewExpense({ ...newExpense, amount: parseFloat(e.target.value) || 0 })}
                      className="w-full bg-white border-2 border-[#E8D9C5] rounded-2xl pl-10 pr-6 py-4 focus:border-[#BF5938] outline-none transition-all font-black text-[#4A3728] text-lg"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-sm font-black text-[#4A3728] uppercase tracking-widest flex items-center gap-2">
                    支出名称
                  </label>
                  <input
                    type="text"
                    value={newExpense.title}
                    onChange={(e) => setNewExpense({ ...newExpense, title: e.target.value })}
                    className="w-full bg-white border-2 border-[#E8D9C5] rounded-2xl px-6 py-4 focus:border-[#BF5938] outline-none transition-all font-black text-[#4A3728] text-base"
                    placeholder="输入支出名称 (如: 奶茶、日用品)"
                  />
                </div>

                <div className="space-y-4">
                  <label className="text-sm font-black text-[#4A3728] uppercase tracking-widest flex items-center gap-2">
                    类别
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: '日常', icon: ShoppingBag },
                      { id: '餐饮', icon: Coffee },
                      { id: '交通', icon: Car },
                      { id: '娱乐', icon: Gamepad2 },
                      { id: '学习', icon: BookOpen },
                      { id: '其他', icon: MoreHorizontal }
                    ].map((cat) => {
                      const Icon = cat.icon;
                      const isSelected = newExpense.category === cat.id;
                      return (
                        <button
                          key={cat.id}
                          onClick={() => setNewExpense({ ...newExpense, category: cat.id })}
                          className={cn(
                            "flex flex-col items-center justify-center p-3 rounded-2xl border-2 transition-all gap-2",
                            isSelected
                              ? "bg-[#BF5938]/10 border-[#BF5938] text-[#BF5938] shadow-sm"
                              : "bg-white border-[#E8D9C5] text-[#8B7E74] hover:border-[#BF5938]/50 hover:bg-[#FDF9F0]"
                          )}
                        >
                          <Icon className="w-6 h-6" />
                          <span className="text-xs font-bold">{cat.id}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  onClick={handleAddExpense}
                  disabled={!newExpense.amount}
                  className="w-full bg-[#BF5938] text-white py-4 rounded-2xl font-black text-lg shadow-[0_4px_0_#8A3A22] hover:translate-y-[2px] hover:shadow-[0_2px_0_#8A3A22] active:translate-y-[4px] active:shadow-none transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-4"
                >
                  确认记录
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {isConfiguringFinance && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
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
                    <Coins className="w-5 h-5 text-[#BF5938]" /> 每月主粮收入 (固定薪资)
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
                      <TrendingUp className="w-5 h-5 text-[#BF5938]" /> 每月副业收入 (预估)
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

                {premiumActive ? (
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
                ) : (
                  <div className="bg-[#FDF6E3] p-4 rounded-2xl border-2 border-dashed border-[#BF5938]/25">
                    <p className="text-xs font-black text-[#BF5938] tracking-widest uppercase mb-1">会员功能</p>
                    <p className="text-sm font-bold text-[#705C4E]">免费用户仅保留“记一笔 + 主业/副业收入配置”。升级会员可解锁完整财务基建。</p>
                  </div>
                )}

                {premiumActive && (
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
                )}

                {premiumActive && (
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
                )}

                {premiumActive && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-black text-[#4A3728] uppercase tracking-widest flex items-center gap-2">
                      <CreditCard className="w-5 h-5 text-[#BF5938]" /> 贷款项目
                    </label>
                    <button
                      onClick={() => setTempConfig({
                        ...tempConfig,
                        loans: [...(tempConfig.loans || []), { id: Math.random().toString(36).substr(2, 9), name: '', amount: 0 }]
                      })}
                      className="text-xs font-bold bg-white border-2 border-dashed border-[#BF5938]/30 text-[#BF5938] hover:bg-[#BF5938]/5 hover:border-[#BF5938] px-3 py-1.5 rounded-xl transition-all flex items-center gap-1 shadow-sm"
                    >
                      <PlusCircle className="w-4 h-4" /> 新增贷款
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
                          <span className="text-xs font-black text-[#A67C52] uppercase tracking-widest">贷款项目</span>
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
                        <p className="text-sm text-[#A1887F] font-bold">暂无贷款项目</p>
                      </div>
                    )}
                  </div>
                </div>
                )}
              </div>

              <div className="p-6 bg-white border-t-2 border-[#D4C5B0]">
                <button
                  onClick={() => {
                    onUpdateConfig(tempConfig);
                    setIsConfiguringFinance(false);
                  }}
                  className="w-full bg-[#BF5938] text-white font-black py-4 rounded-2xl shadow-[4px_4px_0px_#4A3728] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_#4A3728] transition-all flex items-center justify-center gap-2"
                >
                  <Save className="w-5 h-5" /> 保存财务配置
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {isShowingMilestones && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-[#FDF6E3] w-full max-w-lg rounded-[2rem] md:rounded-[3rem] p-6 md:p-10 shadow-2xl border border-[#BF5938]/20 max-h-[80vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-6 md:mb-10">
                <h3 className="text-2xl md:text-3xl font-black text-[#BF5938] tracking-tighter">庄园里程碑</h3>
                <button onClick={() => setIsShowingMilestones(false)} className="p-2 hover:bg-[#BF5938]/10 rounded-full">
                  <X className="w-6 h-6 text-[#705C4E]" />
                </button>
              </div>
              <div className="space-y-4">
                {[...goals, ...assetGoals].map((g: any) => {
                  let daysLeft = g.daysLeft;
                  if (g.deadline) {
                    const today = new Date();
                    const deadline = new Date(g.deadline);
                    const diffTime = deadline.getTime() - today.getTime();
                    daysLeft = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
                  }

                  return (
                    <div key={g.id} className="bg-white p-4 rounded-2xl border border-[#D7CCC8]/30 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#F4E4D4] flex items-center justify-center">
                          <Trophy className="text-[#BF5938] w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-bold text-[#453C38] text-sm">{g.title}</p>
                          <p className="text-[10px] text-[#8B7E74]">{g.category} • {g.progress || 0}%</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-black text-[#BF5938]">{daysLeft || 0} 天后</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        )}

        {(isAddingAsset || isAddingTask || editingGoal) && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-6xl rounded-[3rem] md:rounded-[4rem] p-6 md:p-8 shadow-2xl border-2 border-[#D4C5B0] overflow-y-auto max-h-[90vh] no-scrollbar"
            >
              <div className="flex justify-between items-center mb-6 md:mb-8">
                <div className="flex items-center gap-5">
                  <div className="w-12 h-12 md:w-16 md:h-16 bg-[#BF5938] rounded-2xl md:rounded-[2rem] flex items-center justify-center shadow-xl shadow-[#BF5938]/20 border-2 border-[#4A3728]">
                    <Sprout className="w-6 h-6 md:w-8 md:h-8 text-white" />
                  </div>
                  <div>
                    <h3 className="text-2xl md:text-4xl font-black text-[#4A3728] tracking-tighter">
                      {editingGoal ? '修改目标' : (isAddingTask ? '播种新任务' : '播种新资产')}
                    </h3>
                    <p className="text-xs md:text-base text-[#8B7E74] font-bold opacity-70">为你的森林庄园添加一颗成长种子</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setIsAddingAsset(false);
                    setIsAddingTask(false);
                    setEditingGoal(null);
                  }}
                  className="p-3 hover:bg-[#BF5938]/10 rounded-full transition-all group"
                >
                  <X className="w-6 h-6 md:w-8 md:h-8 text-[#705C4E] group-hover:rotate-90 transition-transform" />
                </button>
              </div>

              <div className="space-y-6">
                {/* Basic Info Card */}
                <div
                  className={cn(
                    "bg-[#FDF9F0] p-6 md:p-8 rounded-[2.5rem] md:rounded-[3rem] border-2 transition-all space-y-6",
                    focusedSection === 'basic'
                      ? "border-[#4A3728] shadow-[6px_6px_0px_#D4C5B0] -translate-y-1"
                      : "border-[#D4C5B0] shadow-sm"
                  )}
                  onFocus={() => setFocusedSection('basic')}
                  onMouseEnter={() => setFocusedSection('basic')}
                >
                  <div className="space-y-2">
                    <label className="text-xs md:text-sm font-black uppercase tracking-widest text-[#A67C52] ml-1 flex items-center gap-2">
                      <Target className="w-4 h-4 text-[#BF5938]" /> {isAddingTask ? '任务名称' : '资产名称'}
                    </label>
                    <input
                      type="text"
                      value={currentGoalData.title || ''}
                      onChange={(e) => setCurrentGoalData({ ...currentGoalData, title: e.target.value })}
                      className={cn(
                        "w-full bg-white border-2 rounded-2xl px-6 py-4 md:py-5 focus:border-[#BF5938] outline-none transition-all font-black text-[#4A3728] text-lg md:text-2xl placeholder:text-[#A1887F]/30",
                        errors.title ? "border-red-500" : "border-[#E8D9C5]"
                      )}
                      placeholder={isAddingTask ? "例如: 每天背50个单词" : "例如: 购房基金 / 学习 Python 编程"}
                    />
                    {errors.title && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.title}</p>}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs md:text-sm font-black uppercase tracking-widest text-[#A67C52] ml-1 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-[#BF5938]" /> 预计灌溉时长
                      </label>
                      <div className="space-y-3">
                        <div className="flex items-center bg-white border-2 border-[#E8D9C5] rounded-2xl focus-within:border-[#BF5938] transition-all overflow-hidden pr-2">
                          <input
                            type="number"
                            step="0.5"
                            min="0.5"
                            value={currentGoalData.duration || 1}
                            onChange={(e) => setCurrentGoalData({ ...currentGoalData, duration: parseFloat(e.target.value) })}
                            onFocus={() => setFocusedSection('basic')}
                            className="flex-1 bg-transparent px-6 py-4 md:py-5 outline-none font-black text-[#4A3728] text-base md:text-lg min-w-0"
                          />
                          <div className="w-px h-8 bg-[#E8D9C5]"></div>
                          <select
                            value={durationUnit}
                            onChange={(e) => setDurationUnit(e.target.value as 'days' | 'months')}
                            className="bg-transparent pl-4 pr-2 py-4 md:py-5 outline-none font-black text-[#4A3728] text-sm cursor-pointer"
                          >
                            <option value="days">天</option>
                            <option value="months">月</option>
                          </select>
                        </div>
                        <p className="text-[10px] text-[#8B7E74] font-bold ml-1 italic opacity-60">
                          * 系统将自动换算为小时进行进度追踪
                        </p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs md:text-sm font-black uppercase tracking-widest text-[#A67C52] ml-1 flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-[#BF5938]" /> 预计完成日期
                      </label>
                      <div className="w-full bg-[#FDF6E3] border-2 border-[#E8D9C5] rounded-2xl px-6 py-4 md:py-5 font-black text-[#A1887F] text-base md:text-lg flex items-center gap-2 select-none">
                        {(() => {
                          const date = new Date();
                          if (durationUnit === 'days') {
                            date.setDate(date.getDate() + (currentGoalData.duration || 0));
                          } else {
                            date.setMonth(date.getMonth() + (currentGoalData.duration || 0));
                          }
                          return date.toISOString().split('T')[0];
                        })()}
                      </div>
                      <p className="text-[10px] text-[#BF5938] font-bold ml-1 italic">
                        * 根据灌溉时长自动推算
                      </p>
                    </div>
                  </div>
                </div>

                {/* Attributes Section - Exact Config Tab UI */}
                <div
                  className={cn(
                    "bg-[#FDF9F0] p-6 md:p-8 rounded-[2.5rem] md:rounded-[3rem] border-2 transition-all space-y-8",
                    focusedSection === 'attributes'
                      ? "border-[#4A3728] shadow-[6px_6px_0px_#D4C5B0] -translate-y-1"
                      : "border-[#D4C5B0] shadow-sm"
                  )}
                  onFocus={() => setFocusedSection('attributes')}
                  onMouseEnter={() => setFocusedSection('attributes')}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <label className="text-xs md:text-sm font-black text-[#4A3728] uppercase tracking-widest flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 text-[#BF5938]" /> 优先级 (四象限)
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        {[
                          { id: 'urgent-important', label: '紧急重要', color: 'bg-red-500', icon: Zap, desc: '立即处理' },
                          { id: 'not-urgent-important', label: '重要不紧急', color: 'bg-green-500', icon: Flag, desc: '长期规划' },
                          { id: 'urgent-not-important', label: '紧急不重要', color: 'bg-yellow-500', icon: Clock, desc: '尽快完成' },
                          { id: 'not-urgent-not-important', label: '不紧急不重要', color: 'bg-gray-400', icon: Coffee, desc: '闲暇处理' }
                        ].map((p) => (
                          <button
                            key={p.id}
                            onClick={() => setCurrentGoalData({ ...currentGoalData, urgency: p.id as any })}
                            onFocus={() => setFocusedSection('attributes')}
                            className={cn(
                              "py-4 px-4 rounded-[1.5rem] font-black transition-all border-2 flex flex-col items-start gap-2 text-left",
                              currentGoalData.urgency === p.id
                                ? "bg-[#4A3728] text-white border-[#4A3728] shadow-lg scale-[1.02]"
                                : "bg-white text-[#705C4E] border-[#D4C5B0] hover:border-[#4A3728]/30"
                            )}
                          >
                            <div className="flex items-center justify-between w-full">
                              <div className={cn("p-2 rounded-xl", currentGoalData.urgency === p.id ? "bg-white/20" : "bg-[#FDF6E3]")}>
                                <p.icon className={cn("w-4 h-4", currentGoalData.urgency === p.id ? "text-white" : "text-[#BF5938]")} />
                              </div>
                              <div className={cn("w-2 h-2 rounded-full", p.color)} />
                            </div>
                            <div>
                              <p className="text-xs md:text-sm font-black">{p.label}</p>
                              <p className={cn("text-[8px] font-bold opacity-60", currentGoalData.urgency === p.id ? "text-white/70" : "text-[#8B7E74]")}>{p.desc}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <label className="text-xs md:text-sm font-black text-[#4A3728] uppercase tracking-widest flex items-center gap-2">
                        <Target className="w-5 h-5 text-[#BF5938]" /> 目标类别
                      </label>
                      <div className="relative">
                        <select
                          value={currentGoalData.category || ''}
                          onChange={(e) => setCurrentGoalData({ ...currentGoalData, category: e.target.value })}
                          onFocus={() => setFocusedSection('attributes')}
                          className="w-full bg-white border-2 border-[#D4C5B0] rounded-2xl px-6 py-3 md:py-4 font-black text-[#4A3728] outline-none focus:border-[#4A3728] appearance-none text-sm"
                        >
                          <option value="技能树">技能树</option>
                          <option value="任务量">任务量</option>
                          <option value="资产目标">资产目标</option>
                          <option value="习惯养成">习惯养成</option>
                          <option value="其他">其他</option>
                        </select>
                        <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none">
                          <Settings className="w-4 h-4 text-[#A1887F]" />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6 pt-6 border-t-2 border-dashed border-[#D4C5B0]">
                    <label className="text-xs md:text-sm font-black text-[#4A3728] uppercase tracking-widest flex items-center gap-2">
                      <Sprout className="w-5 h-5 text-[#BF5938]" /> 灌溉需求 (资源投入)
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <p className="text-[10px] font-black text-[#8B7E74] ml-1">资源类型</p>
                        <select
                          value={currentGoalData.resourceType || ''}
                          onChange={(e) => setCurrentGoalData({ ...currentGoalData, resourceType: e.target.value })}
                          onFocus={() => setFocusedSection('attributes')}
                          className="w-full bg-white border-2 border-[#D4C5B0] rounded-2xl px-4 py-3 font-black text-[#4A3728] outline-none focus:border-[#4A3728] text-sm"
                        >
                          <option value="金钱">金钱</option>
                          <option value="学习">学习</option>
                          <option value="体力">体力</option>
                          <option value="其他">其他</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <p className="text-[10px] font-black text-[#8B7E74] ml-1">目标数值</p>
                        <input
                          type="number"
                          value={currentGoalData.targetAmount || ''}
                          onChange={(e) => setCurrentGoalData({ ...currentGoalData, targetAmount: parseFloat(e.target.value) || 0 })}
                          onFocus={() => setFocusedSection('attributes')}
                          className={cn(
                            "w-full bg-white border-2 rounded-2xl px-4 py-3 font-black text-[#4A3728] outline-none focus:border-[#4A3728] text-sm",
                            errors.targetAmount ? "border-red-500" : "border-[#D4C5B0]"
                          )}
                        />
                        {errors.targetAmount && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.targetAmount}</p>}
                      </div>
                      <div className="space-y-2">
                        <p className="text-[10px] font-black text-[#8B7E74] ml-1">单位</p>
                        <div className="flex gap-2">
                          <select
                            value={newAsset.unit}
                            onChange={(e) => setNewAsset({ ...newAsset, unit: e.target.value })}
                            onFocus={() => setFocusedSection('attributes')}
                            className="flex-1 bg-white border-2 border-[#D4C5B0] rounded-2xl px-4 py-3 font-black text-[#4A3728] outline-none focus:border-[#4A3728] text-sm"
                          >
                            <option value="元">元</option>
                            <option value="课时">课时</option>
                            <option value="个单词">个单词</option>
                            <option value="小时">小时</option>
                            <option value="自定义">自定义</option>
                          </select>
                          {newAsset.unit === '自定义' && (
                            <input
                              type="text"
                              placeholder="单位"
                              value={customUnit}
                              onChange={(e) => setCustomUnit(e.target.value)}
                              onFocus={() => setFocusedSection('attributes')}
                              className="w-20 bg-white border-2 border-[#D4C5B0] rounded-2xl px-3 py-3 font-black text-[#4A3728] outline-none focus:border-[#4A3728] text-sm"
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  onClick={isAddingTask ? handleAddTask : handleAddAsset}
                  className="w-full bg-[#BF5938] text-white py-4 md:py-6 rounded-[2rem] md:rounded-[3rem] font-black text-lg md:text-2xl shadow-xl shadow-[#BF5938]/30 hover:scale-[1.01] active:scale-95 transition-all mt-2 flex items-center justify-center gap-3 group border-2 border-[#4A3728]/10"
                >
                  <Save className="w-6 h-6 md:w-8 md:h-8 group-hover:animate-bounce" />
                  {editingGoal ? '保存修改' : (isAddingTask ? '播下任务种子' : '播下资产种子')}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
