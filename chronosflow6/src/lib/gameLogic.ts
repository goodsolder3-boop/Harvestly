import { Task, Priority, UserConfig, GameState, LevelState, Talent, FinancialRecord } from '../types';

export const PRIORITY_MULTIPLIERS: Record<Priority, number> = {
  'urgent-important': 2.0,
  'not-urgent-important': 1.5,
  'urgent-not-important': 1.2,
  'not-urgent-not-important': 1.0,
};

export const BASE_GOLD_PER_HOUR = 20;
export const BASE_XP_PER_HOUR = 50;

export function calculateReward(
  duration: number,
  priority: Priority,
  category: string,
  smartScore: number,
  userConfig: UserConfig
) {
  const priorityMult = PRIORITY_MULTIPLIERS[priority] || 1.0;

  // 土地肥力 (Soil Fertility) - based on SMART score
  // Default to 1.0, up to 1.5 if SMART score is 100
  const fertilityMult = 1.0 + (smartScore / 100) * 0.5;

  const monthlySalary = userConfig?.monthlySalary || 0;
  const baseHourlyWage = monthlySalary > 0 ? monthlySalary / 21.75 / 8 : BASE_GOLD_PER_HOUR * 10;
  const gameConversionRate = 0.1;
  const baseGoldPerHour = baseHourlyWage * gameConversionRate;

  // Base calculation
  let gold = duration * baseGoldPerHour * priorityMult * fertilityMult;
  let xp = duration * BASE_XP_PER_HOUR * priorityMult;

  // Apply Talents
  const gameState = userConfig.gameState;
  if (gameState) {
    const categoryState = gameState.categories[category];
    if (categoryState) {
      const goldBonus = categoryState.talents.filter(t => t.type === 'gold').reduce((acc, t) => acc + t.value, 0);
      const xpBonus = categoryState.talents.filter(t => t.type === 'xp').reduce((acc, t) => acc + t.value, 0);
      gold *= (1 + goldBonus);
      xp *= (1 + xpBonus);
    }
  }

  return {
    gold: Math.round(gold),
    xp: Math.round(xp)
  };
}

export function calculateTaskReward(task: Task, userConfig: UserConfig) {
  const timeSpent = task.estimatedTime !== undefined ? task.estimatedTime : (task.duration || 1);
  return calculateReward(
    timeSpent,
    task.priority,
    task.category,
    task.score || 0,
    userConfig
  );
}

// 主奖励公式 (gameLogic.ts) - 计算每日产出
export function calculateDailyYield(tasks: Task[], monthlySalary: number, level: number, streakDays: number = 0) {
  const baseHourlyWage = monthlySalary / 21.75 / 8;
  const gameConversionRate = 0.1; // 10%

  let totalFocusTime = 0;
  let totalExp = 0;
  let avgSmartScore = 0;
  let smartScoreCount = 0;

  tasks.forEach(task => {
    if (task.completed) {
      const timeSpent = task.estimatedTime !== undefined ? task.estimatedTime : (task.duration || 0);
      totalFocusTime += timeSpent;
      
      // Exp can just be base XP * time * level multiplier
      totalExp += timeSpent * BASE_XP_PER_HOUR * (1 + level * 0.05);

      if (task.score) {
        avgSmartScore += task.score;
        smartScoreCount++;
      }
    }
  });

  if (smartScoreCount > 0) {
    avgSmartScore /= smartScoreCount;
  }

  // 基础金币入账 = 专注总时长 (小时) * 基础时薪 * 游戏化转化率
  let baseGold = totalFocusTime * baseHourlyWage * gameConversionRate;

  // 额外奖励补贴
  let multiplier = 1.0;
  if (streakDays > 0) {
    multiplier += Math.min(streakDays * 0.05, 0.5); // Max 50% bonus for streaks
  }
  
  // 土地肥力 (SMART) - 任务执行质量
  const fertilityMult = 1.0 + (avgSmartScore / 100) * 0.5;
  multiplier *= fertilityMult;

  let finalGold = Math.round(baseGold * multiplier);
  let finalExp = Math.round(totalExp * multiplier);

  return {
    gold: finalGold,
    exp: finalExp,
    focusTime: totalFocusTime,
    baseHourlyWage,
    multiplier
  };
}

export function getCategoryTitle(level: number) {
  if (level < 3) return '初学乍练';
  if (level < 6) return '小有所长';
  if (level < 9) return '登堂入室';
  if (level < 12) return '融会贯通';
  if (level < 15) return '炉火纯青';
  return '一代宗师';
}

export function getLevelUpRequirement(level: number) {
  return level * 100;
}

export function checkLevelUp(state: LevelState): LevelState {
  let newState = { ...state };
  let req = getLevelUpRequirement(newState.level);
  
  while (newState.xp >= req) {
    newState.xp -= req;
    newState.level += 1;
    newState.availableTalentPoints += 1;
    req = getLevelUpRequirement(newState.level);
  }
  
  return newState;
}

export function calculateFinancials(userConfig: UserConfig, financialRecords?: FinancialRecord[]) {
  const monthlySalary = userConfig.monthlySalary || 0;
  const sideHustles = (userConfig.sideHustles || []).reduce((acc, sh) => acc + (sh.income || 0), 0);
  
  let actualIncome = 0;
  let actualExpenses = 0;
  
  if (financialRecords && financialRecords.length > 0) {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    financialRecords.forEach(record => {
      const recordDate = new Date(record.date);
      if (recordDate.getMonth() === currentMonth && recordDate.getFullYear() === currentYear) {
        if (record.type === 'income') {
          actualIncome += record.amount;
        } else if (record.type === 'expense') {
          actualExpenses += record.amount;
        }
      }
    });
  }

  const totalIncome = monthlySalary + sideHustles + actualIncome;

  const fixedExpenses = (userConfig.fixedExpenses || []).reduce((acc, exp) => acc + (exp.amount || 0), 0);
  const loans = (userConfig.loans || []).reduce((acc, loan) => acc + (loan.amount || 0), 0);
  
  // Calculate monthly subscription cost
  const subscriptions = (userConfig.subscriptions || []).reduce((acc, sub) => {
    let monthlyAmount = sub.amount || 0;
    if (sub.duration === '1年' || sub.duration === '年') {
      monthlyAmount = monthlyAmount / 12;
    } else if (sub.duration === '1季度' || sub.duration === '季') {
      monthlyAmount = monthlyAmount / 3;
    }
    return acc + monthlyAmount;
  }, 0);

  const dailyBudgets = (
    (userConfig.dailyBudgets?.breakfast || 0) +
    (userConfig.dailyBudgets?.lunch || 0) +
    (userConfig.dailyBudgets?.dinner || 0) +
    (userConfig.dailyBudgets?.other || 0)
  ) * 30;
  
  const totalExpenses = fixedExpenses + loans + subscriptions + dailyBudgets + actualExpenses;

  const surplus = totalIncome - totalExpenses;

  return {
    totalIncome,
    totalExpenses,
    surplus,
    loansTotal: loans,
    subscriptionsTotal: subscriptions
  };
}

export const PREDEFINED_ACHIEVEMENTS = [
  { id: 'first_blood', title: '初入庄园', description: '完成你的第一个任务', icon: 'Sprout', condition: (stats: any) => stats.totalTasksCompleted >= 1 },
  { id: 'task_10', title: '小试牛刀', description: '累计完成10个任务', icon: 'CheckCircle2', condition: (stats: any) => stats.totalTasksCompleted >= 10 },
  { id: 'task_50', title: '渐入佳境', description: '累计完成50个任务', icon: 'Trees', condition: (stats: any) => stats.totalTasksCompleted >= 50 },
  { id: 'task_100', title: '效率大师', description: '累计完成100个任务', icon: 'Star', condition: (stats: any) => stats.totalTasksCompleted >= 100 },
  { id: 'gold_1000', title: '第一桶金', description: '累计获得1000金币', icon: 'Coins', condition: (stats: any) => stats.totalGoldEarned >= 1000 },
  { id: 'gold_10000', title: '小有积蓄', description: '累计获得10000金币', icon: 'Wallet', condition: (stats: any) => stats.totalGoldEarned >= 10000 },
  { id: 'settle_7', title: '坚持不懈', description: '累计结算7天', icon: 'Moon', condition: (stats: any) => stats.totalDaysSettled >= 7 },
  { id: 'settle_30', title: '自律达人', description: '累计结算30天', icon: 'Castle', condition: (stats: any) => stats.totalDaysSettled >= 30 },
];

export function checkAchievements(gameState: any): any[] {
  const currentAchievements = gameState.achievements || [];
  const stats = gameState.stats || { totalTasksCompleted: 0, totalGoldEarned: 0, totalDaysSettled: 0 };
  const newAchievements: any[] = [];

  PREDEFINED_ACHIEVEMENTS.forEach(ach => {
    if (!currentAchievements.find((a: any) => a.id === ach.id)) {
      if (ach.condition(stats)) {
        newAchievements.push({
          id: ach.id,
          title: ach.title,
          description: ach.description,
          icon: ach.icon,
          unlockedAt: new Date().toISOString()
        });
      }
    }
  });

  return newAchievements;
}

export const AVAILABLE_CATEGORY_TALENTS: Talent[] = [
  { id: 'cat_xp_1', name: '经验汲取', description: '该类别任务获得的经验增加15%', type: 'xp', value: 0.15 },
  { id: 'cat_gold_1', name: '财富转化', description: '该类别任务获得的金币增加10%', type: 'gold', value: 0.10 },
];

export const AVAILABLE_RESOURCE_TALENTS: Talent[] = [
  { id: 'res_gold_1', name: '资源变现', description: '消耗该资源时额外获得20%金币', type: 'gold', value: 0.20 },
  { id: 'res_xp_1', name: '深度感悟', description: '消耗该资源时额外获得20%经验', type: 'xp', value: 0.20 },
];
