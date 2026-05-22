import { useState, useEffect } from 'react';
import { Task, Goal, AssetGoal, UserConfig, SubTask } from '../types';
import { api } from '../lib/api';
import { motion, AnimatePresence } from 'motion/react';
import { Sprout, Tractor, Leaf, Info, Loader2, CheckCircle2, LayoutDashboard, History, Castle, PlusCircle, Clock, Trash2, AlertCircle, Target, Coins, Zap, BookOpen, Settings, X, Sparkles, ShoppingBag, Car, Gamepad2, MoreHorizontal, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';
import { calculateReward } from '../lib/gameLogic';
import type { UserStatus } from '../vip/types';

interface SmartPageProps {
  editingGoal?: Goal | AssetGoal | null;
  goals?: Goal[];
  userConfig: UserConfig;
  userStatus: UserStatus;
  onRequestUpgrade: (message: string) => void;
  onComplete: (tasks: Task | Task[], shouldNavigate?: boolean) => void;
  onCancel: () => void;
  onProfile?: () => void;
}

type SmartStep = 's' | 'm' | 'a' | 'r' | 't';

function SmartCard({ step, value, score, feedback, isActive, onFocus, onChange }: {
  step: any;
  value: string;
  score: number;
  feedback?: string;
  isActive: boolean;
  onFocus: () => void;
  onChange: (val: string) => void
}) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      className={cn(
        "w-full bg-white rounded-2xl p-3 md:p-5 border-2 transition-all shadow-sm flex flex-col",
        isActive ? "border-[#4A3728] shadow-[3px_3px_0px_#D4C5B0]" : "border-[#D4C5B0]"
      )}
    >
      <div className="flex items-center justify-between mb-2 md:mb-4">
        <div className="flex items-center gap-2 md:gap-3">
          <div className={cn(
            "w-8 h-8 md:w-10 md:h-10 rounded-xl flex items-center justify-center text-white font-black text-sm md:text-lg shadow-sm transition-colors border-2 border-[#4A3728]",
            isActive ? "bg-[#BF5938]" : "bg-[#5D4037]"
          )}>
            {step.label}
          </div>
          <div>
            <h4 className="font-black text-[#4A3728] text-xs md:text-base leading-none mb-0.5 md:mb-1">{step.full}</h4>
            <p className="hidden md:block text-[10px] text-[#8B7E74] font-bold opacity-70">{step.desc}</p>
          </div>
        </div>
        <div className="text-right">
          <span className="text-xs md:text-lg font-black text-[#BF5938]">{score > 0 ? `${score}%` : '--'}</span>
        </div>
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={onFocus}
        placeholder={`填写${step.full}...`}
        className="w-full bg-[#FDF6E3] rounded-xl p-2 md:p-3 text-[10px] md:text-sm font-bold text-[#4A3728] outline-none resize-none h-16 md:h-24 border-2 border-[#D4C5B0] focus:border-[#4A3728] transition-all placeholder:text-[#A1887F]/30"
      />
      <div className="mt-2 md:mt-3 h-1.5 md:h-2 w-full bg-[#F2E8DF] rounded-full overflow-hidden border border-[#D4C5B0]">
        <motion.div animate={{ width: `${score}%` }} className="h-full bg-[#BF5938]" />
      </div>
    </motion.div>
  );
}

export default function SmartPage({ editingGoal, goals = [], userConfig, userStatus, onRequestUpgrade, onComplete, onCancel, onProfile }: SmartPageProps) {
  const [activeTab, setActiveTab] = useState<'smart' | 'decompose' | 'config'>('smart');
  const [activeStep, setActiveStep] = useState<SmartStep>('s');
  const [title, setTitle] = useState('');
  const [smartData, setSmartData] = useState({
    s: '',
    m: '',
    a: '',
    r: '',
    t: '',
  });

  // New Fields
  const [urgency, setUrgency] = useState<'urgent-important' | 'not-urgent-important' | 'urgent-not-important' | 'not-urgent-not-important'>('not-urgent-important');
  const [category, setCategory] = useState('技能树');
  const [resourceType, setResourceType] = useState('学习');
  const [resourceValue, setResourceValue] = useState(0);
  const [resourceUnit, setResourceUnit] = useState('小时');
  const [customUnit, setCustomUnit] = useState('');
  const [irrigationDuration, setIrrigationDuration] = useState(1);

  const [subTasks, setSubTasks] = useState<SubTask[]>([]);
  const [evaluation, setEvaluation] = useState<any>(null);
  const [radarScores, setRadarScores] = useState({ s: 0, m: 0, a: 0, r: 0, t: 0 });
  const [stayOnPage, setStayOnPage] = useState(false);

  useEffect(() => {
    if (editingGoal) {
      setTitle(editingGoal.title);
      setCategory(editingGoal.category);
      setUrgency(editingGoal.urgency);
      if ('resource' in editingGoal && editingGoal.resource) {
        setResourceType(editingGoal.resource.type);
        setResourceValue(editingGoal.resource.value);
        setResourceUnit(editingGoal.resource.unit);
      } else if ('resourceType' in editingGoal) {
        setResourceType(editingGoal.resourceType);
        setResourceValue(editingGoal.targetAmount);
        setResourceUnit(editingGoal.unit);
      }
    }
  }, [editingGoal]);

  const steps: { id: SmartStep; label: string; full: string; desc: string }[] = [
    { id: 's', label: 'S', full: '明确性', desc: '具体要完成什么？谁会参与？在哪里进行？' },
    { id: 'm', label: 'M', full: '可衡量', desc: '如何衡量进度？成功的标准是什么？' },
    { id: 'a', label: 'A', full: '可实现', desc: '你是否有资源和能力完成它？是否现实？' },
    { id: 'r', label: 'R', full: '相关性', desc: '这个目标对你的长期计划重要吗？' },
    { id: 't', label: 'T', full: '时限性', desc: '截止日期是什么时候？需要多长时间？' },
  ];

  const handleAddSubTask = () => {
    setSubTasks([...subTasks, { id: Math.random().toString(36).substr(2, 9), title: '', duration: 0.5, unit: 'h' }]);
  };

  const handleRemoveSubTask = (id: string) => {
    setSubTasks(subTasks.filter(st => st.id !== id));
  };

  const handleUpdateSubTask = (id: string, updates: Partial<SubTask>) => {
    setSubTasks(subTasks.map(st => st.id === id ? { ...st, ...updates } : st));
  };

  const handleUpdateSmartData = (step: SmartStep, value: string) => {
    const newData = { ...smartData, [step]: value };
    setSmartData(newData);
    // Gradient scoring: front-heavy curve so early chars yield higher gain
    let score = 0;
    if (value.length > 0) {
      const len = value.length;
      if (len <= 10) {
        // First 10 chars: 0 -> 65% (steep ramp)
        score = Math.round((len / 10) * 65);
      } else if (len <= 25) {
        // Chars 11-25: 65% -> 100% (gentle ramp)
        score = Math.round(65 + ((len - 10) / 15) * 35);
      } else {
        score = 100;
      }
    }
    setRadarScores(prev => ({ ...prev, [step]: score }));
  };

  const handleSowSeed = () => {
    const finalUnit = resourceUnit === '自定义' ? customUnit : resourceUnit;
    const newTask: Task = {
      id: editingGoal?.id || Math.random().toString(36).substr(2, 9),
      title: title || '未命名任务',
      description: smartData.s,
      duration: irrigationDuration, // Keep for backward compatibility
      estimatedTime: irrigationDuration,
      actualTime: 0,
      status: 'pending',
      category: category,
      priority: urgency,
      completed: false,
      smartData,
      evaluation: evaluation?.feedback,
      score: evaluation?.score,
      resourceType: resourceType,
    };

    // In a real app, we'd also save the Goal/AssetGoal data here
    onComplete(newTask, !stayOnPage);

    if (stayOnPage) {
      setTitle('');
      setSmartData({ s: '', m: '', a: '', r: '', t: '' });
      setSubTasks([]);
      setEvaluation(null);
      setRadarScores({ s: 0, m: 0, a: 0, r: 0, t: 0 });
    }
  };

  return (
    <div className="bg-[#FDF9F0] h-full flex flex-col overflow-hidden">
      <header className="w-full bg-[#FDF9F0]/80 backdrop-blur-md px-4 py-3 flex flex-col gap-1 border-b border-[#D4C5B0]/30 flex-shrink-0">
        <div className="flex justify-between items-center w-full">
          <div className="space-y-0.5">
            <h1 className="text-xl font-black text-[#4A3728] tracking-tight flex items-center gap-2">
              <Target className="text-[#BF5938] w-6 h-6 flex-shrink-0" />
              播种新目标
            </h1>
            <p className="text-[10px] text-[#705C4E] font-medium opacity-80">
              运用SMART原则，将大目标转化为可执行的具体任务。
            </p>
          </div>
          <button
            onClick={onCancel}
            className="p-1.5 bg-white rounded-full border-2 border-[#4A3728] shadow-[2px_2px_0px_#4A3728] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_#4A3728] transition-all"
          >
            <X className="w-5 h-5 text-[#4A3728]" />
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-4 py-4 max-w-5xl mx-auto w-full no-scrollbar">
        <div className="w-full mb-6">
          <div className="relative group">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="输入你的大目标 (例如: 学习React)..."
              className="w-full bg-white border-2 border-[#4A3728] rounded-2xl px-4 py-3 font-black text-lg text-[#4A3728] outline-none shadow-[3px_3px_0px_#D4C5B0] focus:shadow-[1px_1px_0px_#D4C5B0] focus:translate-x-[2px] focus:translate-y-[2px] transition-all placeholder:text-[#A1887F]/30"
            />
            <div className="absolute -right-1 -top-1 bg-[#BF5938] text-white p-1.5 rounded-lg shadow-md transform rotate-12 group-hover:rotate-0 transition-transform">
              <Target className="w-4 h-4" />
            </div>
          </div>
        </div>

        <div className="w-full flex gap-1 mb-3 bg-[#F2E8DF]/30 p-1 rounded-2xl border-2 border-[#D4C5B0] overflow-x-auto no-scrollbar flex-shrink-0">
          <button
            onClick={() => setActiveTab('smart')}
            className={cn(
              "flex-1 min-w-[100px] py-2.5 rounded-xl font-black text-xs transition-all whitespace-nowrap border-2",
              activeTab === 'smart'
                ? "bg-[#4A3728] text-white border-[#4A3728] shadow-md"
                : "text-[#705C4E] border-transparent hover:bg-[#4A3728]/5"
            )}
          >
            SMART 定义
          </button>
          <button
            onClick={() => setActiveTab('decompose')}
            className={cn(
              "flex-1 min-w-[100px] py-2.5 rounded-xl font-black text-xs transition-all whitespace-nowrap border-2",
              activeTab === 'decompose'
                ? "bg-[#4A3728] text-white border-[#4A3728] shadow-md"
                : "text-[#705C4E] border-transparent hover:bg-[#4A3728]/5"
            )}
          >
            任务拆解 ({subTasks.length})
          </button>
        </div>

        {activeTab === 'smart' && (
          <div className="w-full pb-4">
            <div className="w-full max-w-5xl mx-auto">
              <div className="flex flex-col gap-3 md:gap-5">
                {/* Row 1: S and Radar */}
                <div className="grid grid-cols-2 gap-3 md:gap-5 items-center">
                  <SmartCard
                    step={steps[0]}
                    value={smartData.s}
                    score={radarScores.s}
                    feedback={evaluation?.dimensionFeedback?.s}
                    isActive={activeStep === 's'}
                    onFocus={() => setActiveStep('s')}
                    onChange={(val) => handleUpdateSmartData('s', val)}
                  />

                  <div className="flex justify-center items-center h-full min-h-[160px] md:min-h-[240px]">
                    <div className="relative w-full max-w-[180px] md:max-w-[240px] aspect-square bg-white/60 backdrop-blur-sm rounded-full p-2 md:p-4 border-2 border-dashed border-[#BF5938]/30 shadow-inner">
                      <svg className="w-full h-full overflow-visible" viewBox="0 0 400 400">
                        <circle cx="200" cy="200" r="140" fill="none" stroke="#BF593810" strokeDasharray="6 6" strokeWidth="2" />
                        {[0.2, 0.4, 0.6, 0.8, 1].map((scale) => {
                          const r = 140 * scale;
                          const points = [
                            [200, 200 - r],
                            [200 + r * Math.cos(-18 * Math.PI / 180), 200 + r * Math.sin(-18 * Math.PI / 180)],
                            [200 + r * Math.cos(54 * Math.PI / 180), 200 + r * Math.sin(54 * Math.PI / 180)],
                            [200 + r * Math.cos(126 * Math.PI / 180), 200 + r * Math.sin(126 * Math.PI / 180)],
                            [200 + r * Math.cos(198 * Math.PI / 180), 200 + r * Math.sin(198 * Math.PI / 180)],
                          ];
                          return (
                            <path
                              key={scale}
                              d={`M${points[0][0]} ${points[0][1]} L${points[1][0]} ${points[1][1]} L${points[2][0]} ${points[2][1]} L${points[3][0]} ${points[3][1]} L${points[4][0]} ${points[4][1]} Z`}
                              fill="none"
                              stroke="#BF593815"
                              strokeWidth="1"
                            />
                          );
                        })}
                        <motion.path
                          animate={{
                            d: (() => {
                              const rBase = 140;
                              const s = (radarScores.s / 100) * rBase;
                              const m = (radarScores.m / 100) * rBase;
                              const a = (radarScores.a / 100) * rBase;
                              const r = (radarScores.r / 100) * rBase;
                              const t = (radarScores.t / 100) * rBase;
                              const p1 = [200, 200 - s];
                              const p2 = [200 + a * Math.cos(-18 * Math.PI / 180), 200 + a * Math.sin(-18 * Math.PI / 180)]; // Right-top (A)
                              const p3 = [200 + t * Math.cos(54 * Math.PI / 180), 200 + t * Math.sin(54 * Math.PI / 180)];   // Right-bottom (T)
                              const p4 = [200 + r * Math.cos(126 * Math.PI / 180), 200 + r * Math.sin(126 * Math.PI / 180)];  // Left-bottom (R)
                              const p5 = [200 + m * Math.cos(198 * Math.PI / 180), 200 + m * Math.sin(198 * Math.PI / 180)];  // Left-top (M)
                              return `M${p1[0]} ${p1[1]} L${p2[0]} ${p2[1]} L${p3[0]} ${p3[1]} L${p4[0]} ${p4[1]} L${p5[0]} ${p5[1]} Z`;
                            })()
                          }}
                          fill="rgba(191, 89, 56, 0.3)"
                          stroke="#BF5938"
                          strokeWidth="3"
                        />

                        {/* Radar Icons/Labels */}
                        {(() => {
                          const rBase = 165; // Slightly outside the radar
                          const points = [
                            { label: 'S', score: radarScores.s, x: 200, y: 200 - rBase },
                            { label: 'A', score: radarScores.a, x: 200 + rBase * Math.cos(-18 * Math.PI / 180), y: 200 + rBase * Math.sin(-18 * Math.PI / 180) },
                            { label: 'T', score: radarScores.t, x: 200 + rBase * Math.cos(54 * Math.PI / 180), y: 200 + rBase * Math.sin(54 * Math.PI / 180) },
                            { label: 'R', score: radarScores.r, x: 200 + rBase * Math.cos(126 * Math.PI / 180), y: 200 + rBase * Math.sin(126 * Math.PI / 180) },
                            { label: 'M', score: radarScores.m, x: 200 + rBase * Math.cos(198 * Math.PI / 180), y: 200 + rBase * Math.sin(198 * Math.PI / 180) },
                          ];
                          return points.map((p, i) => (
                            <g key={i} transform={`translate(${p.x}, ${p.y})`}>
                              <circle cx="0" cy="0" r="24" fill={activeStep === p.label.toLowerCase() ? "#BF5938" : "#5D4037"} className="transition-all" />
                              <text x="0" y="3" textAnchor="middle" alignmentBaseline="middle" fill="white" fontSize="20" fontWeight="bold">{p.label}</text>
                              <rect x="-18" y="28" width="36" height="18" rx="9" fill="#FDF9F0" stroke="#D4C5B0" strokeWidth="1" />
                              <text x="0" y="40" textAnchor="middle" fill="#BF5938" fontSize="11" fontWeight="bold">{p.score}%</text>
                            </g>
                          ));
                        })()}
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <span className="text-[#BF5938] font-black text-xl">目标</span>
                        <div className="mt-1 bg-[#BF5938] text-white px-2 py-0.5 rounded-full text-[10px] font-black shadow-lg">
                          {evaluation?.score || 0}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Row 2: M and A */}
                <div className="grid grid-cols-2 gap-3 md:gap-5">
                  <SmartCard
                    step={steps[1]}
                    value={smartData.m}
                    score={radarScores.m}
                    feedback={evaluation?.dimensionFeedback?.m}
                    isActive={activeStep === 'm'}
                    onFocus={() => setActiveStep('m')}
                    onChange={(val) => handleUpdateSmartData('m', val)}
                  />
                  <SmartCard
                    step={steps[2]}
                    value={smartData.a}
                    score={radarScores.a}
                    feedback={evaluation?.dimensionFeedback?.a}
                    isActive={activeStep === 'a'}
                    onFocus={() => setActiveStep('a')}
                    onChange={(val) => handleUpdateSmartData('a', val)}
                  />
                </div>

                {/* Row 3: R and T */}
                <div className="grid grid-cols-2 gap-3 md:gap-5">
                  <SmartCard
                    step={steps[3]}
                    value={smartData.r}
                    score={radarScores.r}
                    feedback={evaluation?.dimensionFeedback?.r}
                    isActive={activeStep === 'r'}
                    onFocus={() => setActiveStep('r')}
                    onChange={(val) => handleUpdateSmartData('r', val)}
                  />
                  <SmartCard
                    step={steps[4]}
                    value={smartData.t}
                    score={radarScores.t}
                    feedback={evaluation?.dimensionFeedback?.t}
                    isActive={activeStep === 't'}
                    onFocus={() => setActiveStep('t')}
                    onChange={(val) => handleUpdateSmartData('t', val)}
                  />
                </div>
              </div>
            </div>
          </div>
        )}



        {activeTab === 'decompose' && (
          <div className="w-full space-y-4 animate-in fade-in slide-in-from-bottom-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-[#BF5938] flex items-center gap-2">
                <Leaf className="w-5 h-5" /> 子任务列表
              </h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleAddSubTask}
                  className="text-xs font-bold bg-[#BF5938] text-white px-3 py-1.5 rounded-full shadow-sm hover:bg-[#A64D2E] transition-colors flex items-center gap-1"
                >
                  <PlusCircle className="w-3.5 h-3.5" /> 添加子任务
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {subTasks.map((st, idx) => (
                <motion.div
                  key={st.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="bg-white p-4 rounded-2xl border border-[#BF5938]/10 shadow-sm flex items-center gap-4"
                >
                  <div className="w-8 h-8 rounded-full bg-[#BF5938]/10 flex items-center justify-center text-[#BF5938] font-bold text-xs">
                    {idx + 1}
                  </div>
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      placeholder="子任务名称..."
                      value={st.title}
                      onChange={(e) => handleUpdateSubTask(st.id, { title: e.target.value })}
                      className="w-full bg-transparent border-none p-0 text-sm font-bold text-[#3E2723] focus:ring-0 placeholder:text-[#A1887F]/30"
                    />
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-[#A1887F]" />
                      <input
                        type="number"
                        step={st.unit === 'm' || st.unit === '分钟' ? 1 : 0.5}
                        min={st.unit === 'm' || st.unit === '分钟' ? 1 : 0.5}
                        value={st.duration}
                        onChange={(e) => handleUpdateSubTask(st.id, { duration: parseFloat(e.target.value) })}
                        className="w-16 bg-[#FDF6E3] border-none rounded-lg px-2 py-1 text-xs font-bold text-[#BF5938] focus:ring-0"
                      />
                      <select
                        value={st.unit}
                        onChange={(e) => handleUpdateSubTask(st.id, { unit: e.target.value as any })}
                        className="bg-transparent border-none text-[10px] font-black text-[#BF5938] focus:ring-0 cursor-pointer p-0"
                      >
                        <option value="h">小时</option>
                        <option value="m">分钟</option>
                      </select>
                    </div>
                  </div>
                  <button
                    onClick={() => handleRemoveSubTask(st.id)}
                    className="p-2 text-[#A1887F] hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </motion.div>
              ))}
              {subTasks.length === 0 && (
                <div className="text-center p-6 bg-[#FDF9F0] rounded-3xl border-2 border-dashed border-[#D4C5B0] space-y-4">
                  <div className="w-12 h-12 mx-auto bg-[#BF5938]/10 rounded-full flex items-center justify-center">
                    <Leaf className="w-6 h-6 text-[#BF5938]" />
                  </div>
                  <div>
                    <h4 className="font-black text-[#A67C52] mb-1">拆解才能更好实现</h4>
                    <p className="text-xs text-[#8B7E74] font-bold">参考示例：如果目标是"背诵50个单词"...</p>
                  </div>
                  <div className="text-left space-y-2 mt-4 inline-block bg-white/50 p-4 rounded-xl border border-[#D4C5B0]/30 w-full">
                    <p className="text-[10px] text-[#A67C52] font-black tracking-widest uppercase mb-2">预设拆解参考</p>
                    <div className="flex items-center gap-2 text-xs font-bold text-[#705C4E]">
                      <div className="w-4 h-4 rounded bg-[#BF5938] text-white flex justify-center items-center text-[8px]">1</div>
                      <span>准备词汇表并过一遍 (10分钟)</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-bold text-[#705C4E]">
                      <div className="w-4 h-4 rounded bg-[#BF5938] text-white flex justify-center items-center text-[8px]">2</div>
                      <span>开始专注第一轮拼写记忆 (20分钟)</span>
                    </div>
                  </div>
                  <button
                    onClick={handleAddSubTask}
                    className="mt-4 px-6 py-2 bg-[#F2E8D5] text-[#A67C52] hover:bg-[#BF5938] hover:text-white border-2 border-[#D4C5B0] hover:border-[#4A3728] rounded-xl text-sm font-black transition-all"
                  >
                    开始建立我的子目标
                  </button>
                </div>
              )}
            </div>
          </div>
        )}


        <div className="w-full mt-2 space-y-3 pb-32">
          <div className="flex items-center gap-2 px-3 py-3 bg-[#BF5938]/5 rounded-xl border border-[#BF5938]/10">
            <Coins className="w-4 h-4 text-[#BF5938]" />
            <span className="text-xs font-black text-[#BF5938]">
              预估奖励: +{calculateReward(
                subTasks.length > 0 ? subTasks.reduce((acc, st) => acc + st.duration, 0) : 1,
                urgency,
                category,
                evaluation?.score || 0,
                userConfig
              ).gold} G
            </span>
          </div>
          <div className="flex items-center gap-2 px-3 py-3 bg-[#BF5938]/5 rounded-xl border border-[#BF5938]/10">
            <input
              type="checkbox"
              id="stayOnPage"
              checked={stayOnPage}
              onChange={(e) => setStayOnPage(e.target.checked)}
              className="w-5 h-5 text-[#BF5938] border-[#BF5938]/20 rounded-lg focus:ring-[#BF5938] cursor-pointer"
            />
            <label htmlFor="stayOnPage" className="text-xs font-black text-[#BF5938] cursor-pointer select-none">
              添加后留在本页 (继续添加更多任务)
            </label>
          </div>

          <div className="flex flex-col gap-3">
            {activeTab === 'smart' ? (
              <button
                onClick={() => setActiveTab('decompose')}
                disabled={!title}
                className="w-full py-3.5 bg-[#F2E8D5] text-[#A67C52] border-2 border-[#D4C5B0] hover:border-[#4A3728] hover:bg-[#BF5938] hover:text-white rounded-2xl font-black text-lg shadow-[3px_3px_0px_#D4C5B0] hover:shadow-[3px_3px_0px_#4A3728] transition-all active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_#4A3728] flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <span>下一步：拆解子目标</span>
                <ChevronRight className="w-5 h-5" />
              </button>
            ) : (
              <button
                onClick={handleSowSeed}
                disabled={!title}
                className="w-full py-3.5 bg-[#BF5938] text-white border-2 border-[#4A3728] rounded-2xl font-black text-lg shadow-[3px_3px_0px_#4A3728] transition-all active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_#4A3728] flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Leaf className="w-5 h-5" />
                <span>{editingGoal ? '保存所有修改' : (stayOnPage ? '完成并继续下一个' : '播下种子 (完成)')}</span>
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
