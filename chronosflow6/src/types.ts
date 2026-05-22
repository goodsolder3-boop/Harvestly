export type Priority = 'urgent-important' | 'not-urgent-important' | 'urgent-not-important' | 'not-urgent-not-important';

export interface Task {
  id: string;
  title: string;
  description: string;
  duration: number; // in hours, acts as estimated time historically
  estimatedTime?: number;
  actualTime?: number;
  startTime?: string; // ISO string or simple hour
  date?: string; // YYYY-MM-DD
  lane?: number; // Lane index for parallel tasks
  isRecurring?: boolean; // If the task is a daily recurring task
  repeatDays?: number[]; // [0, 1, 2, 3, 4, 5, 6] for Sun-Sat
  category: string;
  priority: Priority;
  completed: boolean;
  status?: 'pending' | 'in-progress' | 'completed';
  linkedGoalId?: string; // ID of the Dashboard Task Goal this task serves
  providedProgress?: number; // How much progress this task contributes when completed
  smartData?: {
    s: string;
    m: string;
    a: string;
    r: string;
    t: string;
  };
  evaluation?: string;
  score?: number;
  resourceType?: string;
  subTasks?: SubTask[];
}

export interface SubTask {
  id: string;
  title: string;
  duration: number;
  unit: 'h' | 'm' | '小时' | '分钟';
}

export interface Goal {
  id: string;
  title: string;
  progress: number;
  target: number;
  current: number;
  daysLeft: number;
  dailyRequirement: string;
  category: string;
  urgency: Priority;
  type: 'financial' | 'skill' | 'task' | 'asset';
  resource?: {
    type: string;
    value: number;
    unit: string;
  };
  deadline?: string;
  /**
   * 非 VIP 且试用到期后：第 11 个及以后的目标会被自动冻结。
   */
  isFrozen?: boolean;
}

export interface AssetGoal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  unit: string;
  deadline: string; // ISO date
  category: string;
  urgency: Priority;
  resourceType: string;
  duration?: number; // in hours, for irrigation
  /**
   * 非 VIP 且试用到期后：第 11 个及以后的目标会被自动冻结。
   */
  isFrozen?: boolean;
}

export interface SideHustle {
  id: string;
  name: string;
  income: number;
  category: 'stock' | 'freelance' | 'other';
}

export interface FinancialRecord {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  date: string;
  title?: string;
  note?: string;
}

export interface DailyBudget {
  breakfast: number;
  lunch: number;
  dinner: number;
  other: number;
}

export interface FixedExpense {
  id: string;
  name: string;
  amount: number;
  category: string;
}

export interface Loan {
  id: string;
  name: string;
  amount: number; // Monthly payment
  totalAmount?: number;
  duration?: string;
}

export interface Subscription {
  id: string;
  name: string;
  amount: number;
  duration: string;
}

export interface Talent {
  id: string;
  name: string;
  description: string;
  type: 'gold' | 'xp';
  value: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt: string;
}

export interface LevelState {
  level: number;
  xp: number;
  talents: Talent[];
  availableTalentPoints: number;
}

export interface GameState {
  estateLevel: number; // Also acts as the overall 'level'
  currentExp?: number;
  nextLevelExp?: number;
  streakDays?: number;
  totalGold?: number;
  categories: Record<string, LevelState>;
  resources: Record<string, LevelState>;
  achievements?: Achievement[];
  taskHistory?: Task[];
  stats?: {
    totalTasksCompleted: number;
    totalGoldEarned: number;
    totalDaysSettled: number;
  };
}

export interface UserConfig {
  monthlySalary: number;
  sideHustles: SideHustle[];
  dailyBudgets?: DailyBudget;
  fixedExpenses?: FixedExpense[];
  loans?: Loan[];
  subscriptions?: Subscription[];
  isPremium: boolean;
  lastSettlementDate?: string; // YYYY-MM-DD
  gameState?: GameState;
  skipSettlementConfirm?: boolean;
  isLoggedIn?: boolean;
  username?: string;
  email?: string;
  avatar?: string;
  /**
   * 首次注册登录时间（ISO），用于 3 天游标试用与限时闪购窗口计算。
   */
  registeredAt?: string;
  /**
   * 试用截止时间（ISO），到期且非 VIP 时触发冻结/额度限制。
   */
  trialEndsAt?: string;
}

export interface SettlementRecord {
  date: string;
  tasksCompleted: number;
  dailySalary: number;
  sideIncome: number;
  dailyExpenses?: number;
  totalEnergy: number;
  smartScore: number;
  totalGoldEarned: number;
  totalXpEarned: number;
}

export type View = 'landing' | 'dashboard' | 'timeline' | 'smart' | 'settlement' | 'auth' | 'manual' | 'character-stats';
