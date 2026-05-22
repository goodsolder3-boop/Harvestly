import { useState, useEffect, useMemo } from 'react';
import { View, Task, Goal, UserConfig, AssetGoal, SettlementRecord, FinancialRecord } from './types';
import LandingPage from './components/LandingPage';
import DashboardPage from './components/DashboardPage';
import TimelinePage from './components/TimelinePage';
import SmartPage from './components/SmartPage';
import SettlementPage from './components/SettlementPage';
import ManualPage from './components/ManualPage';
import CharacterStatsPage from './components/CharacterStatsPage';
import { motion, AnimatePresence } from 'motion/react';
import { LayoutDashboard, History, Castle, PlusCircle, Sparkles } from 'lucide-react';
import { calculateTaskReward, calculateDailyYield, checkLevelUp, checkAchievements, calculateFinancials } from './lib/gameLogic';
import { cn } from './lib/utils';
import AuthPage from './components/AuthPage';
import SettlementModal from './components/SettlementModal';
import { api } from './lib/api';
import { loadUserStatus, saveUserStatus } from './vip/storage';
import type { UserStatus } from './vip/types';
import { ensureTrial } from './vip/trial';
import { applyFreezeIfNeeded } from './vip/freeze';
import { UpgradeModal } from './components/UpgradeModal';
import { PaywallModal } from './components/PaywallModal';
import { Capacitor } from '@capacitor/core';
import type { PlatformKey } from './vip/priceConfig';
import { guard } from './vip/permissions';
import { RevenueCatPaymentProvider } from './payments/RevenueCatPaymentProvider';

export default function App() {
  const [currentView, setCurrentView] = useState<View>('landing');
  const [userConfig, setUserConfig] = useState<UserConfig>(() => {
    const saved = localStorage.getItem('userConfig');
    const defaultConfig: UserConfig = {
      monthlySalary: 5000,
      sideHustles: [],
      isPremium: false,
      registeredAt: undefined,
      trialEndsAt: undefined,
      fixedExpenses: [
        { id: '1', name: '庄园维护费 (房租)', amount: 2000, category: '固定支出' },
        { id: '2', name: '灌溉水电费', amount: 300, category: '固定支出' },
      ],
      gameState: {
        estateLevel: 1,
        categories: {
          '技能树': { level: 1, xp: 0, talents: [], availableTalentPoints: 0 },
          '资产目标': { level: 1, xp: 0, talents: [], availableTalentPoints: 0 },
          '习惯养成': { level: 1, xp: 0, talents: [], availableTalentPoints: 0 },
        },
        resources: {
          '学习': { level: 1, xp: 0, talents: [], availableTalentPoints: 0 },
          '金钱': { level: 1, xp: 0, talents: [], availableTalentPoints: 0 },
          '体力': { level: 1, xp: 0, talents: [], availableTalentPoints: 0 },
        }
      }
    };
    if (!saved) return defaultConfig;
    try {
      const parsed = JSON.parse(saved);
      const merged = { ...defaultConfig, ...parsed };
      // Ensure nested objects exist
      if (!merged.gameState) merged.gameState = defaultConfig.gameState;
      if (!merged.gameState.categories) merged.gameState.categories = defaultConfig.gameState.categories;
      if (!merged.gameState.resources) merged.gameState.resources = defaultConfig.gameState.resources;

      // Ensure default categories exist in the map
      Object.keys(defaultConfig.gameState.categories).forEach(cat => {
        if (!merged.gameState.categories[cat]) {
          merged.gameState.categories[cat] = defaultConfig.gameState.categories[cat];
        }
      });
      Object.keys(defaultConfig.gameState.resources).forEach(res => {
        if (!merged.gameState.resources[res]) {
          merged.gameState.resources[res] = defaultConfig.gameState.resources[res];
        }
      });

      return merged;
    } catch (e) {
      return defaultConfig;
    }
  });
  const [userStatus, setUserStatus] = useState<UserStatus>(() => ensureTrial(loadUserStatus()));
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [upgradeMessage, setUpgradeMessage] = useState('');
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [assetGoals, setAssetGoals] = useState<AssetGoal[]>([]);
  const [financialRecords, setFinancialRecords] = useState<FinancialRecord[]>([]);
  const [editingGoal, setEditingGoal] = useState<Goal | AssetGoal | null>(null);
  const [isSettlementOpen, setIsSettlementOpen] = useState(false);
  const [isSettling, setIsSettling] = useState(false);
  const [currentSettlement, setCurrentSettlement] = useState<SettlementRecord | null>(null);

  // Initial data loading
  useEffect(() => {
    const loadData = async () => {
      try {
        const [config, t, g, ag, fr] = await Promise.all([
          api.getUserConfig(),
          api.getTasks(),
          api.getGoals(),
          api.getAssetGoals(),
          api.getFinancialRecords()
        ]);
        if (config && Object.keys(config).length > 0) setUserConfig(prev => ({ ...prev, ...config }));
        if (t && t.length > 0) setTasks(t);
        if (g && g.length > 0) setGoals(g);
        if (ag && ag.length > 0) setAssetGoals(ag);
        if (fr && fr.length > 0) setFinancialRecords(fr);
      } catch (e) {
        console.error('Failed to load data from backend', e);
      }
    };
    loadData();
  }, []);

  // If backend/local userConfig contains trial fields, hydrate userStatus from it.
  useEffect(() => {
    const next: UserStatus = ensureTrial({
      ...userStatus,
      isVIP: userConfig.isPremium || userStatus.isVIP,
      registeredAt: userConfig.registeredAt || userStatus.registeredAt,
      trialEndsAt: userConfig.trialEndsAt || userStatus.trialEndsAt,
    });
    const changed =
      next.isVIP !== userStatus.isVIP ||
      next.registeredAt !== userStatus.registeredAt ||
      next.trialEndsAt !== userStatus.trialEndsAt;
    if (changed) setUserStatus(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userConfig.registeredAt, userConfig.trialEndsAt, userConfig.isPremium]);

  // Keep a single source of truth: userStatus drives legacy userConfig.isPremium
  useEffect(() => {
    setUserConfig((prev) => {
      if (prev.isPremium === !!userStatus.isVIP && prev.trialEndsAt === userStatus.trialEndsAt && prev.registeredAt === userStatus.registeredAt) return prev;
      return {
        ...prev,
        isPremium: !!userStatus.isVIP,
        trialEndsAt: userStatus.trialEndsAt,
        registeredAt: userStatus.registeredAt,
      };
    });
    saveUserStatus(userStatus);
  }, [userStatus]);

  // Trial end trigger + freezing logic
  useEffect(() => {
    const res = applyFreezeIfNeeded({ status: userStatus, goals, assetGoals });
    if (!res.changed) return;
    setGoals(res.goals);
    setAssetGoals(res.assetGoals);
  }, [userStatus, goals, assetGoals]);

  const isVIPOrInTrial = useMemo(() => {
    // userStatus.trialEndsAt 为空时视为非试用，试用逻辑以“首次注册登录”写入为准
    const now = Date.now();
    const trialEnds = userStatus.trialEndsAt ? Date.parse(userStatus.trialEndsAt) : NaN;
    const inTrial = !Number.isNaN(trialEnds) && now < trialEnds;
    return userStatus.isVIP || inTrial;
  }, [userStatus]);

  const platform = useMemo<PlatformKey>(() => {
    const p = Capacitor.getPlatform();
    if (p === 'ios' || p === 'android') return p;
    return 'web';
  }, []);

  const entitlementId = import.meta.env.VITE_REVENUECAT_ENTITLEMENT_ID || 'vip';
  const paymentProvider = useMemo(() => new RevenueCatPaymentProvider(entitlementId), [entitlementId]);

  const refreshVipFromProvider = async () => {
    const status = await paymentProvider.getStatus();
    setUserStatus((prev) => ({ ...prev, isVIP: status.isVIP }));
  };

  // Configure RevenueCat when running in native container
  useEffect(() => {
    const run = async () => {
      const appUserId = userConfig.isLoggedIn ? (userConfig.email || userConfig.username || null) : null;
      await paymentProvider.configure({ appUserId });
      await refreshVipFromProvider();
    };
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userConfig.isLoggedIn, userConfig.email]);

  const onDenied = (d: { message: string }) => {
    setUpgradeMessage(d.message);
    setUpgradeOpen(true);
  };

  const requestUpgrade = (message: string) => {
    setUpgradeMessage(message);
    setUpgradeOpen(true);
  };

  const openPaywall = () => {
    setUpgradeOpen(false);
    setPaywallOpen(true);
  };

  // Persistence to backend
  useEffect(() => {
    if (Object.keys(userConfig).length > 0) api.saveUserConfig(userConfig);
    localStorage.setItem('userConfig', JSON.stringify(userConfig));
  }, [userConfig]);

  useEffect(() => {
    if (tasks.length > 0) api.saveTasks(tasks);
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    if (assetGoals.length > 0) api.saveAssetGoals(assetGoals);
    localStorage.setItem('assetGoals', JSON.stringify(assetGoals));
  }, [assetGoals]);

  useEffect(() => {
    if (financialRecords.length > 0) api.saveFinancialRecords(financialRecords);
    localStorage.setItem('financialRecords', JSON.stringify(financialRecords));
  }, [financialRecords]);

  useEffect(() => {
    if (goals.length > 0) api.saveGoals(goals);
    localStorage.setItem('goals', JSON.stringify(goals));
  }, [goals]);

  const [energy, setEnergy] = useState(85);
  const [gold, setGold] = useState(2450);

  // Settlement Logic
  const performSettlement = (dateStr: string) => {
    setIsSettling(true);

    // 延迟执行结算逻辑，以展示动画
    setTimeout(() => {
      const dayTasks = (tasks || []).filter(t => t.date === dateStr && t.completed);
      const uncompletedTasks = (tasks || []).filter(t => t.date === dateStr && !t.completed);

      const financials = calculateFinancials(userConfig, financialRecords);
      const dailySalary = (userConfig.monthlySalary || 0) / 30;
      const sideIncome = ((userConfig.sideHustles || []).reduce((acc, h) => acc + h.income, 0)) / 30;
      const dailyExpenses = financials.totalExpenses / 30;

      const streakDays = userConfig.gameState?.streakDays || 0;
      const currentLevel = userConfig.gameState?.estateLevel || 1;

      const dailyYield = calculateDailyYield(dayTasks, userConfig.monthlySalary || 0, currentLevel, streakDays);

      let totalGoldEarned = dailyYield.gold;
      let totalXpEarned = dailyYield.exp;

      let newGameState = { ...userConfig.gameState } as any;
      if (!newGameState.categories) newGameState.categories = {};
      if (!newGameState.resources) newGameState.resources = {};
      if (!newGameState.stats) newGameState.stats = { totalTasksCompleted: 0, totalGoldEarned: 0, totalDaysSettled: 0 };
      if (!newGameState.achievements) newGameState.achievements = [];
      if (newGameState.currentExp === undefined) newGameState.currentExp = 0;
      if (newGameState.nextLevelExp === undefined) newGameState.nextLevelExp = 1000;
      if (newGameState.totalGold === undefined) newGameState.totalGold = 0;
      if (newGameState.streakDays === undefined) newGameState.streakDays = 0;

      // Add tasks to history
      if (!newGameState.taskHistory) newGameState.taskHistory = [];
      newGameState.taskHistory = [...newGameState.taskHistory, ...dayTasks];

      // We still want to distribute XP to categories and resources
      dayTasks.forEach(task => {
        const reward = calculateTaskReward(task, userConfig); // Keeping this for granular category XP, though the global total is from dailyYield

        if (!newGameState.categories[task.category]) {
          newGameState.categories[task.category] = { level: 1, xp: 0, talents: [], availableTalentPoints: 0 };
        }
        newGameState.categories[task.category].xp += reward.xp;
        newGameState.categories[task.category] = checkLevelUp(newGameState.categories[task.category]);

        if (task.resourceType) {
          if (!newGameState.resources[task.resourceType]) {
            newGameState.resources[task.resourceType] = { level: 1, xp: 0, talents: [], availableTalentPoints: 0 };
          }
          newGameState.resources[task.resourceType].xp += reward.xp;
          newGameState.resources[task.resourceType] = checkLevelUp(newGameState.resources[task.resourceType]);
        }
      });

      newGameState.stats.totalTasksCompleted += dayTasks.length;
      newGameState.stats.totalGoldEarned += Math.round(totalGoldEarned);
      newGameState.stats.totalDaysSettled += 1;

      newGameState.currentExp += totalXpEarned;
      newGameState.totalGold += totalGoldEarned;
      newGameState.streakDays += 1; // Increment streak

      // Global level up logic based on prompt
      while (newGameState.currentExp >= newGameState.nextLevelExp) {
        newGameState.currentExp -= newGameState.nextLevelExp;
        newGameState.estateLevel += 1; // Assuming estateLevel is the global level
        newGameState.nextLevelExp = Math.round(newGameState.nextLevelExp * 1.5);
      }

      const newAchievements = checkAchievements(newGameState);
      if (newAchievements.length > 0) {
        newGameState.achievements = [...newGameState.achievements, ...newAchievements];
      }

      // Move uncompleted tasks to tomorrow
      if (uncompletedTasks.length > 0) {
        const tomorrow = new Date(dateStr);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const tomorrowStr = tomorrow.toISOString().split('T')[0];

        setTasks(prev => prev.map(t => {
          if (t.date === dateStr && !t.completed) {
            return { ...t, date: tomorrowStr, startTime: undefined };
          }
          return t;
        }));
      }

      setGold(prev => prev + Math.round(totalGoldEarned));
      setUserConfig(prev => ({
        ...prev,
        lastSettlementDate: dateStr,
        gameState: newGameState
      }));

      const totalEnergy = dayTasks.reduce((acc, t) => acc + ((t.duration || 0) * 10), 0);
      const avgScore = dayTasks.length > 0
        ? Math.round(dayTasks.reduce((acc, t) => acc + (t.score || 80), 0) / dayTasks.length)
        : 0;

      const record: SettlementRecord = {
        date: dateStr,
        tasksCompleted: dayTasks.length,
        dailySalary,
        sideIncome,
        dailyExpenses,
        totalEnergy,
        smartScore: avgScore,
        totalGoldEarned,
        totalXpEarned
      };

      setCurrentSettlement(record);
      setIsSettling(false);
      setIsSettlementOpen(true);
    }, 1500);
  };

  // Auto-settlement and Morning Review
  useEffect(() => {
    const checkSettlement = () => {
      const now = new Date();
      const todayStr = now.toISOString().split('T')[0];
      const hour = now.getHours();

      // Auto-settle at 11 PM
      if (hour === 23 && userConfig.lastSettlementDate !== todayStr) {
        performSettlement(todayStr);
      }

      // Morning review (after 7 AM, if yesterday wasn't settled)
      const yesterday = new Date(now);
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];
      if (hour >= 7 && hour < 23 && userConfig.lastSettlementDate !== yesterdayStr && userConfig.lastSettlementDate !== todayStr) {
        performSettlement(yesterdayStr);
      }
    };

    const interval = setInterval(checkSettlement, 60000); // Check every minute
    checkSettlement(); // Initial check
    return () => clearInterval(interval);
  }, [userConfig, tasks]);

  // Handle recurring tasks for the current day
  useEffect(() => {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const dayOfWeek = today.getDay();

    setTasks(prev => {
      const recurringTemplates = prev.filter(t => t.isRecurring || (t.repeatDays && t.repeatDays.length > 0));
      const newInstances: Task[] = [];

      recurringTemplates.forEach(template => {
        // Prevent duplicate spawning if there's already an active instance today
        const alreadyExists = prev.some(t => t.title === template.title && t.date === todayStr);
        const shouldRunToday = template.repeatDays && template.repeatDays.length > 0
          ? template.repeatDays.includes(dayOfWeek)
          : true; // fallback to true if only isRecurring was set (old behavior)

        if (!alreadyExists && shouldRunToday) {
          newInstances.push({
            ...template,
            id: Math.random().toString(36).substr(2, 9),
            date: todayStr,
            startTime: undefined,
            completed: false,
            isRecurring: false,
          });
        }
      });

      if (newInstances.length > 0) {
        return [...prev, ...newInstances];
      }
      return prev;
    });
  }, []); // Run once on mount

  const addTask = (newTask: Task) => {
    setTasks([...tasks, newTask]);
  };

  const addTasks = (newTasks: Task[]) => {
    setTasks([...tasks, ...newTasks]);
  };

  const updateTask = (updatedTask: Task) => {
    setTasks(tasks.map(t => t.id === updatedTask.id ? updatedTask : t));
  };

  const deleteTask = (taskId: string) => {
    setTasks(tasks.filter(t => t.id !== taskId));
  };

  const renderView = () => {
    switch (currentView) {
      case 'landing':
        return <LandingPage onStart={() => setCurrentView('dashboard')} />;
      case 'dashboard':
        return (
          <DashboardPage
            goals={goals}
            assetGoals={assetGoals}
            financialRecords={financialRecords}
            userConfig={userConfig}
            userStatus={userStatus}
            energy={energy}
            gold={gold}
            onNavigate={setCurrentView}
            onProfile={() => setCurrentView('auth')}
            onRequestUpgrade={requestUpgrade}
            onAddAssetGoal={(g) =>
              guard(
                'AssetGoalLimit2',
                userStatus,
                { assetGoals },
                onDenied,
                () => setAssetGoals([...assetGoals, g]),
              )
            }
            onAddGoal={(g) =>
              guard('TaskGoalLimit2', userStatus, { goals }, onDenied, () => setGoals([...goals, g]))
            }
            onDeleteAssetGoal={(id) => setAssetGoals(assetGoals.filter(g => g.id !== id))}
            onUpdateAssetGoal={(g) => setAssetGoals(assetGoals.map(old => old.id === g.id ? g : old))}
            onAddFinancialRecord={(r) => setFinancialRecords([...financialRecords, r])}
            onUpdateConfig={setUserConfig}
            onUpdateGoal={(g) => setGoals(goals.map(old => old.id === g.id ? g : old))}
            onEditGoal={(g) => {
              setEditingGoal(g);
              setCurrentView('smart');
            }}
          />
        );
      case 'timeline':
        return (
          <TimelinePage
            tasks={tasks}
            goals={goals}
            userConfig={userConfig}
            userStatus={userStatus}
            onAddTask={() =>
              guard(
                'TaskModuleCreateOver10',
                userStatus,
                { tasks },
                onDenied,
                () => setCurrentView('smart'),
              )
            }
            onNavigate={setCurrentView}
            onRequestUpgrade={requestUpgrade}
            onUpdateTask={updateTask}
            onDeleteTask={deleteTask}
            onUpdateGoal={(g) => setGoals(goals.map(old => old.id === g.id ? g : old))}
            onManualSettlement={() => performSettlement(new Date().toISOString().split('T')[0])}
            onProfile={() => setCurrentView('auth')}
          />
        );
      case 'smart':
        return (
          <SmartPage
            editingGoal={editingGoal}
            goals={goals}
            userConfig={userConfig}
            userStatus={userStatus}
            onRequestUpgrade={requestUpgrade}
            onComplete={(newTasks, shouldNavigate = true) => {
              guard('TaskModuleCreateOver10', userStatus, { tasks }, onDenied, () => {
                if (Array.isArray(newTasks)) {
                  addTasks(newTasks);
                } else {
                  addTask(newTasks);
                }
                setEditingGoal(null);
                if (shouldNavigate) setCurrentView('timeline');
              });
            }}
            onCancel={() => {
              setEditingGoal(null);
              setCurrentView('dashboard');
            }}
            onProfile={() => setCurrentView('auth')}
          />
        );
      case 'settlement': {
        const todayStr = new Date().toISOString().split('T')[0];
        const todayTasks = tasks.filter(t => t.date === todayStr);
        return (
          <SettlementPage
            tasks={todayTasks}
            gold={gold}
            userConfig={userConfig}
            financialRecords={financialRecords}
            onUpdateConfig={setUserConfig}
            onNavigate={(view) => setCurrentView(view)}
            onFinish={() => {
              performSettlement(todayStr);
              setCurrentView('dashboard');
            }}
            onProfile={() => setCurrentView('auth')}
            onUpgradeEstate={() => {
              const currentLevel = userConfig.gameState?.estateLevel || 1;
              const cost = currentLevel * 1000;
              if (gold >= cost) {
                setGold(prev => prev - cost);
                setUserConfig(prev => ({
                  ...prev,
                  gameState: {
                    ...prev.gameState,
                    estateLevel: currentLevel + 1,
                    categories: prev.gameState?.categories || {},
                    resources: prev.gameState?.resources || {}
                  }
                }));
              }
            }}
          />
        );
      }
      case 'auth':
        return (
          <AuthPage
            userConfig={userConfig}
            onUpdateConfig={setUserConfig}
            userStatus={userStatus}
            onUpdateStatus={setUserStatus}
            onOpenPaywall={openPaywall}
            onLogin={() => setCurrentView('dashboard')}
          />
        );
      case 'character-stats':
        return (
          <CharacterStatsPage
            userConfig={userConfig}
            onNavigate={setCurrentView}
          />
        );
      case 'manual':
        return <ManualPage onNavigate={setCurrentView} />;
      default:
        return <LandingPage onStart={() => setCurrentView('dashboard')} />;
    }
  };

  return (
    <div className="h-screen overflow-hidden bg-[#FDF9F0] text-[#3E2723] font-sans flex flex-col">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentView}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
          className="flex-1 overflow-hidden flex flex-col"
        >
          {renderView()}
        </motion.div>
      </AnimatePresence>

      <AnimatePresence>
        {isSettling && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[1000] bg-[#4A3728] flex flex-col items-center justify-center text-[#FDF6E3]"
          >
            <motion.div
              animate={{
                rotate: 360,
                scale: [1, 1.2, 1]
              }}
              transition={{
                rotate: { duration: 2, repeat: Infinity, ease: "linear" },
                scale: { duration: 1, repeat: Infinity }
              }}
              className="mb-8"
            >
              <Sparkles className="w-16 h-16" />
            </motion.div>
            <h2 className="text-2xl font-black tracking-widest mb-2">正在结算今日成果...</h2>
            <p className="opacity-60 text-sm">正在将汗水转化为庄园的基石</p>
          </motion.div>
        )}

        {isSettlementOpen && (
          <SettlementModal
            record={currentSettlement || { date: '', tasksCompleted: 0, dailySalary: 0, sideIncome: 0, totalEnergy: 0, smartScore: 0, totalGoldEarned: 0, totalXpEarned: 0 }}
            onClose={() => setIsSettlementOpen(false)}
          />
        )}
      </AnimatePresence>

      {currentView !== 'landing' && currentView !== 'auth' && (
        <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-evenly items-center px-4 pb-2 pt-3 bg-[#FDF6E3]/95 backdrop-blur-2xl border-t-2 border-[#D4C5B0] shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)] rounded-t-[2.5rem]">
          <button
            onClick={() => setCurrentView('dashboard')}
            className={cn(
              "flex flex-col items-center justify-center px-4 py-2 transition-all rounded-2xl",
              currentView === 'dashboard' ? "bg-[#E7DBCF] text-[#4A3728] shadow-inner" : "text-[#705C4E] hover:bg-[#4A3728]/5"
            )}
          >
            <LayoutDashboard className="w-5 h-5 mb-0.5" />
            <span className="text-[9px] font-black tracking-wider">仪表盘</span>
          </button>
          <button
            onClick={() => setCurrentView('smart')}
            className={cn(
              "flex flex-col items-center justify-center px-4 py-2 transition-all rounded-2xl",
              currentView === 'smart' ? "bg-[#E7DBCF] text-[#4A3728] shadow-inner" : "text-[#705C4E] hover:bg-[#4A3728]/5"
            )}
          >
            <PlusCircle className="w-5 h-5 mb-0.5" />
            <span className="text-[9px] font-black tracking-wider">目标</span>
          </button>
          <button
            onClick={() => setCurrentView('timeline')}
            className={cn(
              "flex flex-col items-center justify-center px-4 py-2 transition-all rounded-2xl",
              currentView === 'timeline' ? "bg-[#E7DBCF] text-[#4A3728] shadow-inner" : "text-[#705C4E] hover:bg-[#4A3728]/5"
            )}
          >
            <History className="w-5 h-5 mb-0.5" />
            <span className="text-[9px] font-black tracking-wider">时间轴</span>
          </button>
          <button
            onClick={() => setCurrentView('settlement')}
            className={cn(
              "flex flex-col items-center justify-center px-4 py-2 transition-all rounded-2xl",
              currentView === 'settlement' ? "bg-[#E7DBCF] text-[#4A3728] shadow-inner" : "text-[#705C4E] hover:bg-[#4A3728]/5"
            )}
          >
            <Castle className="w-5 h-5 mb-0.5" />
            <span className="text-[9px] font-black tracking-wider">定居点</span>
          </button>
        </nav>
      )}

      <UpgradeModal
        open={upgradeOpen}
        message={upgradeMessage || '该功能需要会员权限。'}
        onClose={() => setUpgradeOpen(false)}
        onUpgrade={openPaywall}
      />
      <PaywallModal
        open={paywallOpen}
        platform={platform}
        userStatus={userStatus}
        onClose={() => setPaywallOpen(false)}
        onPurchase={async (plan) => {
          const res = await paymentProvider.purchase(plan);
          if (!res.ok) {
            if (!res.cancelled) alert(res.errorMessage || '购买失败');
            return;
          }
          await refreshVipFromProvider();
          setPaywallOpen(false);
        }}
        onRestore={async () => {
          const res = await paymentProvider.restore();
          if (!res.ok) {
            alert(res.errorMessage || '恢复购买失败');
            return;
          }
          await refreshVipFromProvider();
          setPaywallOpen(false);
        }}
      />
    </div>
  );
}
