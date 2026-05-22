import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Task, View, Goal } from '../types';
import { LayoutDashboard, History, Flag, Castle, Settings, ChevronLeft, ChevronRight, Sun, PlusCircle, Trees, Zap, BookOpen, Construction, GripVertical, AlarmClock, X, Save, Trash2, Sprout, Clock, Calendar, Sparkles, Moon, Coins, Target } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { playHarvestSound } from '../lib/audio';
import { calculateTaskReward } from '../lib/gameLogic';
import { UserConfig } from '../types';
import type { UserStatus } from '../vip/types';

interface TimelinePageProps {
  tasks: Task[];
  goals: Goal[];
  userConfig: UserConfig;
  userStatus: UserStatus;
  onAddTask: () => void;
  onNavigate: (view: View) => void;
  onRequestUpgrade: (message: string) => void;
  onUpdateTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onUpdateGoal: (goal: Goal) => void;
  onManualSettlement?: () => void;
  onProfile?: () => void;
}

export default function TimelinePage({ tasks, goals, userConfig, userStatus, onAddTask, onNavigate, onRequestUpgrade, onUpdateTask, onDeleteTask, onUpdateGoal, onManualSettlement, onProfile }: TimelinePageProps) {
  const [amStartHour, setAmStartHour] = useState(() => Number(localStorage.getItem('timeline_am_start')) || 7);
  const [pmStartHour, setPmStartHour] = useState(() => Number(localStorage.getItem('timeline_pm_start')) || 19);
  const [timePeriod, setTimePeriod] = useState<'AM' | 'PM'>(() => (localStorage.getItem('timeline_period') as 'AM' | 'PM') || 'AM');

  const timelineStartHour = timePeriod === 'AM' ? amStartHour : pmStartHour;

  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);

  useEffect(() => {
    const now = new Date();
    const hour = now.getHours();
    const period = (hour >= 12 && hour < 24) ? 'PM' : 'AM';
    setTimePeriod(period);
    localStorage.setItem('timeline_period', period);

    // Auto sync date
    const interval = setInterval(() => {
      const today = new Date().toISOString().split('T')[0];
      if (selectedDate !== today) setSelectedDate(today);
    }, 60000); // Check every minute
    return () => clearInterval(interval);
  }, []);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedScroll = localStorage.getItem('timeline_scroll_pos');
    if (savedScroll && scrollRef.current) {
      scrollRef.current.scrollLeft = Number(savedScroll);
    }
  }, []);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    localStorage.setItem('timeline_scroll_pos', e.currentTarget.scrollLeft.toString());
  };

  const handleTimePeriodChange = (period: 'AM' | 'PM') => {
    setTimePeriod(period);
    localStorage.setItem('timeline_period', period);
  };

  const handleStartHourChange = (hour: number) => {
    if (timePeriod === 'AM') {
      setAmStartHour(hour);
      localStorage.setItem('timeline_am_start', hour.toString());
    } else {
      setPmStartHour(hour);
      localStorage.setItem('timeline_pm_start', hour.toString());
    }
  };

  const timelineTasks = useMemo(() =>
    tasks.filter(t => t.startTime && t.date === selectedDate).map(t => ({ ...t, lane: t.lane || 0 })),
    [tasks, selectedDate]
  );

  const taskPool = useMemo(() =>
    tasks.filter(t => !t.startTime),
    [tasks]
  );

  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [showSmartPanel, setShowSmartPanel] = useState(false);

  const hours = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => {
      const h = (timelineStartHour + i) % 24;
      return `${h.toString().padStart(2, '0')}:00`;
    });
  }, [timePeriod, amStartHour, pmStartHour]);

  const getMinutes = (time: string) => {
    const [h, m] = time.split(':').map(Number);
    return h * 60 + m;
  };

  const calculateLane = (startTime: string, duration: number, existingTasks: (Task & { lane?: number })[]) => {
    const start = getMinutes(startTime);
    const end = start + (duration * 60);

    let lane = 0;
    while (lane < 10) {
      const hasOverlap = existingTasks.some(t => {
        if (t.lane !== lane) return false;
        const tStart = getMinutes(t.startTime!);
        const tEnd = tStart + (t.duration * 60);
        return (start < tEnd && end > tStart);
      });

      if (!hasOverlap) return lane;
      lane++;
    }
    return 0;
  };

  const handleAddToTimeline = (task: Task, startTime: string) => {
    const lane = calculateLane(startTime, task.duration, timelineTasks);
    const updatedTask = { ...task, startTime, date: selectedDate, lane };
    onUpdateTask(updatedTask);
  };

  const handleDragStart = (e: React.DragEvent, task: Task, source: 'pool' | 'timeline') => {
    e.dataTransfer.setData('task', JSON.stringify(task));
    e.dataTransfer.setData('source', source);
    e.dataTransfer.effectAllowed = 'move';

    // Create a ghost element for better visual feedback
    const dragIcon = document.createElement('div');
    dragIcon.style.padding = '12px 24px';
    dragIcon.style.background = '#BF5938';
    dragIcon.style.color = 'white';
    dragIcon.style.borderRadius = '16px';
    dragIcon.style.position = 'absolute';
    dragIcon.style.top = '-1000px';
    dragIcon.style.fontWeight = 'black';
    dragIcon.style.boxShadow = '0 10px 25px -5px rgba(191, 89, 56, 0.4)';
    dragIcon.style.zIndex = '1000';
    dragIcon.innerText = task.title;
    document.body.appendChild(dragIcon);
    e.dataTransfer.setDragImage(dragIcon, 20, 20);
    setTimeout(() => document.body.removeChild(dragIcon), 0);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const taskData = e.dataTransfer.getData('task');
    const source = e.dataTransfer.getData('source');
    if (!taskData) return;

    try {
      const task: Task = JSON.parse(taskData);
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left + e.currentTarget.scrollLeft;

      const offset = timelineStartHour;
      const hourWidthPx = e.currentTarget.scrollWidth / 12;
      const totalMinutes = (x / hourWidthPx) * 60;

      let startHour = (Math.floor(totalMinutes / 60) + offset) % 24;
      let startMinute = Math.round(totalMinutes % 60);

      startMinute = Math.round(startMinute / 5) * 5;
      if (startMinute === 60) {
        startMinute = 0;
        startHour += 1;
      }

      const startTime = `${startHour.toString().padStart(2, '0')}:${startMinute.toString().padStart(2, '0')}`;

      if (source === 'timeline') {
        const lane = calculateLane(startTime, task.duration, timelineTasks.filter(t => t.id !== task.id));
        onUpdateTask({ ...task, startTime, date: selectedDate, lane });
      } else {
        handleAddToTimeline(task, startTime);
      }
    } catch (err) {
      console.error("Failed to parse task data", err);
    }
  };

  const handlePoolDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const taskData = e.dataTransfer.getData('task');
    const source = e.dataTransfer.getData('source');
    if (!taskData || source !== 'timeline') return;

    try {
      const task: Task = JSON.parse(taskData);
      const updatedTask = { ...task, startTime: undefined, date: undefined, lane: undefined };
      onUpdateTask(updatedTask);
    } catch (err) {
      console.error("Failed to move task back to pool", err);
    }
  };

  const handleUpdateTaskDetails = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask) return;

    let updatedTask = { ...editingTask };
    if (updatedTask.startTime) {
      const otherTasks = timelineTasks.filter(t => t.id !== updatedTask.id);
      const newLane = calculateLane(updatedTask.startTime, updatedTask.duration, otherTasks);
      updatedTask.lane = newLane;
      updatedTask.date = selectedDate; // Ensure it stays on current date if edited
    }

    onUpdateTask(updatedTask);
    setIsEditModalOpen(false);
    setEditingTask(null);
  };

  const handleDeleteTask = (taskId: string) => {
    onDeleteTask(taskId);
    setIsEditModalOpen(false);
    setEditingTask(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleQuickAdd = (task: Task, e: React.MouseEvent) => {
    e.stopPropagation();
    // Find the first available slot starting from current period
    const offset = timePeriod === 'AM' ? timelineStartHour : (timelineStartHour + 12) % 24;
    let startHour = offset;
    let startMinute = 0;

    // Simple logic: find a time that doesn't overlap
    let attempts = 0;
    while (attempts < 24) { // Try for 12 hours in 30min increments
      const h = startHour;
      const startTime = `${h.toString().padStart(2, '0')}:${startMinute.toString().padStart(2, '0')}`;
      const lane = calculateLane(startTime, task.duration, timelineTasks);

      // If we found a lane, we can place it
      if (lane < 10) {
        handleAddToTimeline(task, startTime);
        return;
      }

      // Try next 30 min slot
      startMinute += 30;
      if (startMinute >= 60) {
        startMinute = 0;
        startHour += 1;
      }
      attempts++;
    }

    // Fallback: just add at period start
    handleAddToTimeline(task, `${offset.toString().padStart(2, '0')}:00`);
  };

  const [activeAlarms, setActiveAlarms] = useState<Record<string, boolean>>({});
  const [harvestingTaskId, setHarvestingTaskId] = useState<string | null>(null);

  const handleToggleComplete = (task: Task, e: React.MouseEvent) => {
    e.stopPropagation();
    const newCompleted = !task.completed;

    if (newCompleted) {
      // Play sound based on how many tasks are already completed today
      const completedToday = timelineTasks.filter(t => t.completed).length;
      playHarvestSound(completedToday + 1);

      // Trigger harvest animation
      setHarvestingTaskId(task.id);
      setTimeout(() => setHarvestingTaskId(null), 1000);

      // Add progress to linked goal
      if (task.linkedGoalId && task.providedProgress && onUpdateGoal && goals) {
        const goal = goals.find(g => g.id === task.linkedGoalId);
        if (goal) {
          const newCurrent = goal.current + task.providedProgress;
          onUpdateGoal({
            ...goal,
            current: newCurrent,
            progress: Math.min(Math.floor((newCurrent / goal.target) * 100), 100)
          });
        }
      }
    } else {
      // Un-check: subtract progress
      if (task.linkedGoalId && task.providedProgress && onUpdateGoal && goals) {
        const goal = goals.find(g => g.id === task.linkedGoalId);
        if (goal) {
          const newCurrent = Math.max(0, goal.current - task.providedProgress);
          onUpdateGoal({
            ...goal,
            current: newCurrent,
            progress: Math.min(Math.floor((newCurrent / goal.target) * 100), 100)
          });
        }
      }
    }

    onUpdateTask({ ...task, completed: newCompleted });
  };

  const toggleAlarm = (taskId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveAlarms(prev => ({
      ...prev,
      [taskId]: !prev[taskId]
    }));
  };

  const getTaskIcon = (category: string) => {
    switch (category) {
      case '维护': return <Trees className="w-5 h-5" />;
      case '办公': return <Zap className="w-5 h-5" />;
      case '学习': return <BookOpen className="w-5 h-5" />;
      default: return <Construction className="w-5 h-5" />;
    }
  };

  // Date navigation helpers
  const getDates = () => {
    const dates = [];
    const today = new Date();
    const dayOfWeek = today.getDay(); // 0 (Sun) to 6 (Sat)

    // Get start of current week (Sunday)
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - dayOfWeek);

    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      dates.push(d);
    }
    return dates;
  };

  const formatDate = (date: Date) => {
    const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
    const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    const shortWeekdays = ['日', '一', '二', '三', '四', '五', '六'];
    return {
      full: date.toISOString().split('T')[0],
      year: date.getFullYear(),
      month: months[date.getMonth()],
      monthNum: date.getMonth() + 1,
      day: date.getDate(),
      weekday: weekdays[date.getDay()],
      shortWeekday: shortWeekdays[date.getDay()],
      isToday: date.toISOString().split('T')[0] === new Date().toISOString().split('T')[0]
    };
  };

  const getPriorityTheme = (priority: string) => {
    switch (priority) {
      case 'urgent-important': return { bg: '#F8DFD4', border: '#D06040', text: '#A03A20' };
      case 'not-urgent-important': return { bg: '#E4F1D9', border: '#728C4A', text: '#43582A' };
      case 'urgent-not-important': return { bg: '#F2E8D5', border: '#A67C52', text: '#63472A' };
      case 'not-urgent-not-important': return { bg: '#EBEBEB', border: '#BDBDBD', text: '#6B6B6B' };
      default: return { bg: '#FDF6E3', border: '#D4C5B0', text: '#4A3728' };
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'urgent-important': return '紧急且重要';
      case 'not-urgent-important': return '重要不紧急';
      case 'urgent-not-important': return '紧急不重要';
      case 'not-urgent-not-important': return '不紧急不重要';
      default: return '普通';
    }
  };

  return (
    <div className="bg-[#FDF9F0] h-full flex flex-col overflow-hidden">
      <header className="bg-[#FDF6E3]/90 backdrop-blur-md border-b border-[#E8D9C5]/50 flex-shrink-0">
        <div className="flex justify-between items-center w-full px-4 py-2 max-w-7xl mx-auto">
          <div className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity" onClick={onProfile}>
            {userConfig.avatar ? (
              userConfig.avatar.startsWith('http') ? (
                <img src={userConfig.avatar} alt="avatar" className="w-8 h-8 rounded-full border border-[#D7CCC8]/50 object-cover bg-white flex-shrink-0" />
              ) : (
                <span className="text-2xl flex-shrink-0 leading-none">{userConfig.avatar}</span>
              )
            ) : (
              <div className="w-8 h-8 rounded-full overflow-hidden ring-2 ring-[#BF5938]/20 border-2 border-white">
                <img
                  className="w-full h-full object-cover"
                  src="https://picsum.photos/seed/user/100/100"
                  referrerPolicy="no-referrer"
                />
              </div>
            )}
            <h1 className="text-lg font-extrabold text-[#BF5938] tracking-tight">我的横向时间轴</h1>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-hidden flex flex-col px-3 pt-3 max-w-7xl mx-auto w-full">
        <section className="mb-3 flex-shrink-0">
          <div className="bg-[#FDF9F0] rounded-[1.5rem] p-3 border-2 border-[#D4C5B0] shadow-[3px_3px_0px_#D4C5B0] overflow-hidden">
            {/* Top Controls Row */}
            <div className="flex items-center justify-between mb-3 px-1">
              <div className="flex items-center gap-2">
                <div className="flex bg-white p-0.5 rounded-lg border-2 border-[#D4C5B0] shadow-sm">
                  <button
                    onClick={() => handleTimePeriodChange('AM')}
                    className={cn(
                      "px-2 py-0.5 rounded-md text-[9px] font-black transition-all",
                      timePeriod === 'AM' ? "bg-[#BF5938] text-white shadow-sm" : "text-[#705C4E] hover:bg-[#BF5938]/5"
                    )}
                  >
                    上午
                  </button>
                  <button
                    onClick={() => handleTimePeriodChange('PM')}
                    className={cn(
                      "px-2 py-0.5 rounded-md text-[9px] font-black transition-all",
                      timePeriod === 'PM' ? "bg-[#BF5938] text-white shadow-sm" : "text-[#705C4E] hover:bg-[#BF5938]/5"
                    )}
                  >
                    下午
                  </button>
                </div>

                <div className="relative group flex items-center">
                  <button className="flex items-center gap-1.5 bg-white px-2 py-1 rounded-lg border-2 border-[#D4C5B0] shadow-sm group-hover:border-[#BF5938] transition-all w-full h-full">
                    <Calendar className="w-3 h-3 text-[#BF5938]" />
                    <span className="text-[8px] font-black text-[#A67C52] uppercase tracking-wider">日期</span>
                  </button>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="absolute inset-0 opacity-0 cursor-pointer z-20 w-full h-full"
                  />
                </div>

                <div className="flex items-center gap-1.5 bg-white px-2 py-1 rounded-lg border-2 border-[#D4C5B0] shadow-sm">
                  <Clock className="w-3 h-3 text-[#BF5938]" />
                  <select
                    value={timelineStartHour}
                    onChange={(e) => handleStartHourChange(parseInt(e.target.value))}
                    className="text-[9px] font-bold text-[#4A3728] outline-none bg-transparent appearance-none cursor-pointer"
                  >
                    {Array.from({ length: 24 }, (_, i) => (
                      <option key={i} value={i}>{i.toString().padStart(2, '0')}</option>
                    ))}
                  </select>
                  <span className="text-[7px] font-black text-[#A67C52]">点起</span>
                </div>
              </div>

              {onManualSettlement && (
                <button
                  onClick={onManualSettlement}
                  className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#BF5938] text-white font-black text-[10px] shadow-[2px_2px_0px_#8E3E26] hover:translate-y-[1px] hover:shadow-none transition-all"
                >
                  <Moon className="w-3 h-3" />
                  结算
                </button>
              )}
            </div>

            {/* Date Selector Row */}
            <div className="flex items-center gap-1 px-1">
              <button
                onClick={() => setSelectedDate(new Date().toISOString().split('T')[0])}
                className={cn(
                  "px-2 py-1.5 rounded-lg font-black text-[9px] transition-all border-2 flex-shrink-0 mr-1",
                  selectedDate === new Date().toISOString().split('T')[0]
                    ? "bg-[#BF5938] text-white border-[#BF5938] shadow-[1px_1px_0px_#8E3E26]"
                    : "bg-white text-[#705C4E] border-[#D4C5B0] hover:border-[#BF5938]/30"
                )}
              >
                今
              </button>
              <div className="flex-1 flex items-center justify-between">
                {getDates().map(date => {
                  const info = formatDate(date);
                  const isSelected = info.full === selectedDate;

                  return (
                    <button
                      key={info.full}
                      onClick={() => setSelectedDate(info.full)}
                      className={cn(
                        "flex flex-col items-center min-w-[34px] py-1 rounded-lg transition-all border-2 flex-shrink-0",
                        isSelected
                          ? "bg-[#BF5938] text-white border-[#BF5938] shadow-[1px_1px_0px_#8E3E26]"
                          : "bg-white text-[#705C4E] border-[#D4C5B0] hover:border-[#BF5938]/30"
                      )}
                    >
                      <span className={cn("text-[6px] font-bold mb-0.5", isSelected ? "text-white/80" : "text-[#A67C52]")}>
                        {info.shortWeekday}
                      </span>
                      <span className="text-[10px] font-black leading-none">{info.day}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              className="mt-2 overflow-x-auto pb-2 scrollbar-hide touch-pan-x"
              ref={scrollRef}
              onScroll={handleScroll}
            >
              <div
                className="relative min-w-[1200px] md:min-w-[2400px] h-[240px] bg-[#7D5D3F] rounded-xl border-2 border-[#5D4037] shadow-inner overflow-hidden"
                style={{
                  backgroundImage: 'linear-gradient(to right, #D4C5B0 1px, transparent 1px)',
                  backgroundSize: 'calc(100% / 12) 100%'
                }}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
              >

                <div className="flex w-full absolute top-0 pt-1 pointer-events-none z-10 bg-[#5D4037]/20 backdrop-blur-[2px] rounded-t-xl">
                  {hours.map(hour => (
                    <div key={hour} className="flex-1 flex-shrink-0 text-[8px] font-black text-white/90 text-center border-r last:border-r-0 border-white/10 py-0.5">{hour}</div>
                  ))}
                </div>

                {timelineTasks.map((task) => {
                  const hourWidth = 100 / 12; // Percentage width for one hour in the 12-hour window
                  const offset = timelineStartHour;
                  const taskMinutes = getMinutes(task.startTime || "00:00");
                  let taskHour = Math.floor(taskMinutes / 60);

                  // Handle wrap around for custom start hour
                  let relativeMinutes = taskMinutes - (offset * 60);
                  if (relativeMinutes < 0) relativeMinutes += 24 * 60;

                  // Only show tasks that fall within the current 12-hour window
                  if (relativeMinutes < 0 || relativeMinutes >= 12 * 60) return null;

                  const leftPos = (relativeMinutes / 60) * hourWidth;
                  const isShort = task.duration < 0.75;
                  const isVeryShort = task.duration < 0.4;

                  return (
                    <motion.div
                      key={task.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e as any, task, 'timeline')}
                      onClick={() => {
                        setEditingTask(task);
                        setIsEditModalOpen(true);
                      }}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{
                        opacity: task.completed ? 0.6 : 1,
                        scale: harvestingTaskId === task.id ? [1, 1.1, 1] : 1,
                        filter: task.completed ? 'grayscale(0.5)' : 'grayscale(0)',
                        boxShadow: harvestingTaskId === task.id ? '0 0 15px rgba(191, 89, 56, 0.4)' : '0 2px 4px -1px rgba(0, 0, 0, 0.1)'
                      }}
                      className={cn(
                        "absolute p-1.5 rounded-lg shadow-sm border-2 flex flex-col justify-between group cursor-pointer hover:-translate-y-0.5 transition-all",
                        task.completed && "opacity-70 scale-[0.98] border-[#D4C5B0]"
                      )}
                      style={{
                        left: `${leftPos}%`,
                        top: `${(task.lane || 0) * 80 + 30}px`,
                        width: `${Math.max(task.duration * hourWidth, hourWidth * 0.5)}%`,
                        height: '75px',
                        backgroundColor: task.completed ? '#F5F5F5' : getPriorityTheme(task.priority).bg,
                        borderColor: task.completed ? '#D4C5B0' : getPriorityTheme(task.priority).border,
                        color: task.completed ? '#8B7E74' : getPriorityTheme(task.priority).text,
                        transform: 'translateZ(0)',
                        backfaceVisibility: 'hidden'
                      }}
                      title={task.title}
                    >
                      <div className="overflow-hidden h-full flex flex-col">
                        <div className="flex items-center justify-between mb-0.5">
                          {!isVeryShort && (
                            <span className={cn(
                              "px-1 py-0.5 rounded-full text-[6px] font-bold truncate max-w-[50%]",
                              task.completed ? "bg-gray-200 text-gray-500" : "bg-[#BF5938]/10 text-[#BF5938]"
                            )}>
                              {task.category}
                            </span>
                          )}
                          <span className="text-[6px] font-bold text-[#705C4E]">{task.startTime}</span>
                        </div>
                        <div className="flex items-start gap-0.5">
                          {task.completed && <Sprout className="w-2.5 h-2.5 text-[#606C38] flex-shrink-0 mt-0.5" />}
                          <p className={cn(
                            "font-bold leading-tight break-words",
                            task.completed ? "text-gray-500" : "text-[#4A3728]",
                            isVeryShort ? "text-[8px]" : isShort ? "text-[9px]" : "text-[10px]"
                          )}>
                            {task.title}
                          </p>
                        </div>
                        {!isVeryShort && (
                          <div className="mt-auto flex justify-between items-center">
                            <span className="text-[7px] font-bold text-[#BF5938]/70 flex items-center gap-0.5">
                              <Coins className="w-2 h-2" /> +{calculateTaskReward(task, userConfig).gold} G
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center justify-between mt-auto pt-0.5">
                        <div className="flex items-center gap-1">
                          {task.completed && (
                            <span className="text-[6px] font-black text-[#606C38] uppercase tracking-tighter">已完成</span>
                          )}
                          <button
                            onClick={(e) => handleToggleComplete(task, e)}
                            className={cn(
                              "p-0.5 rounded-full transition-all",
                              task.completed ? "bg-[#606C38] text-white" : "bg-black/5 text-current hover:bg-black/10"
                            )}
                          >
                            {task.completed ? <Sprout className="w-2.5 h-2.5" /> : <Sparkles className="w-2.5 h-2.5" />}
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section className="flex-1 overflow-hidden flex flex-col min-h-0">
          <div className="flex items-center justify-between mb-2 px-1 flex-shrink-0">
            <div className="flex items-center gap-2">
              <PlusCircle className="w-4 h-4 text-[#BF5938]" />
              <h3 className="font-black text-sm text-[#4A3728]">任务池</h3>
            </div>
            <button
              onClick={onAddTask}
              className="text-[9px] font-black text-[#BF5938] flex items-center gap-1 hover:scale-105 transition-all"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              创建新模块
            </button>
          </div>

          <div
            className="flex-1 overflow-x-auto no-scrollbar overflow-y-hidden flex items-start gap-4 pb-4 px-2 group/pool touch-pan-x snap-x scroll-smooth"
            onDrop={handlePoolDrop}
            onDragOver={handleDragOver}
          >
            {taskPool.length === 0 && (
              <div className="flex-1 flex flex-col items-center justify-center py-4 text-[#A67C52] bg-white/50 rounded-2xl border-2 border-dashed border-[#D4C5B0]">
                <p className="font-black text-[10px]">暂无可用任务模块</p>
              </div>
            )}
            {taskPool.map(task => (
              <motion.div
                key={task.id}
                draggable
                onDragStart={(e) => handleDragStart(e as any, task, 'pool')}
                onClick={() => {
                  setEditingTask(task);
                  setIsEditModalOpen(true);
                }}
                className="flex-shrink-0 w-44 snap-center bg-white p-3 rounded-2xl border-2 border-[#D4C5B0] shadow-[2px_2px_0px_#D4C5B0] hover:shadow-[3px_3px_0px_#D4C5B0] transition-all cursor-grab active:cursor-grabbing group relative overflow-hidden"
              >
                <div className="flex gap-2 items-start">
                  <div className="w-8 h-8 bg-[#FDF9F0] rounded-lg flex items-center justify-center border-2 border-[#D4C5B0] shadow-sm flex-shrink-0">
                    {getTaskIcon(task.category)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-black text-[#4A3728] text-[10px] truncate">{task.title}</h4>
                    <p className="text-[8px] font-bold text-[#705C4E]">{task.duration}h</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className={cn(
                        "text-[7px] font-black uppercase tracking-wider px-1 py-0.5 rounded-md border",
                        task.priority === 'urgent-important' ? 'text-[#BF5938] border-[#BF5938]/20 bg-[#BF5938]/5' :
                          task.priority === 'not-urgent-important' ? 'text-[#606C38] border-[#606C38]/20 bg-[#606C38]/5' :
                            task.priority === 'urgent-not-important' ? 'text-[#A67C52] border-[#A67C52]/20 bg-[#A67C52]/5' : 'text-[#705C4E] border-[#D4C5B0]/20 bg-[#FDF9F0]'
                      )}>
                        {getPriorityLabel(task.priority).slice(0, 2)}
                      </span>
                      <span className="text-[8px] font-bold text-[#BF5938]/70 flex items-center gap-0.5">
                        <Coins className="w-2.5 h-2.5" /> +{calculateTaskReward(task, userConfig).gold} G
                      </span>
                      <button
                        onClick={(e) => handleQuickAdd(task, e)}
                        className="flex items-center gap-1 bg-[#BF5938] text-white px-2 py-1 rounded-lg text-[8px] font-black hover:scale-105 active:scale-95 transition-all shadow-[1px_1px_0px_#8E3E26]"
                      >
                        <PlusCircle className="w-2.5 h-2.5" />
                        放入
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      </main>

      <AnimatePresence>
        {isEditModalOpen && editingTask && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#4A3728]/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-[#FDF9F0] w-full max-w-lg rounded-[2.5rem] p-6 md:p-8 shadow-2xl border-2 border-[#D4C5B0] overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-[#BF5938]/10 rounded-2xl flex items-center justify-center border-2 border-[#BF5938]/20">
                    <Sparkles className="w-6 h-6 text-[#BF5938]" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-[#4A3728] tracking-tight">任务详情</h3>
                    <p className="text-xs font-bold text-[#8B7E74]">查看并调整领地任务模块</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsEditModalOpen(false)}
                  className="p-2 hover:bg-[#BF5938]/10 rounded-full transition-colors"
                >
                  <X className="w-6 h-6 text-[#705C4E]" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto no-scrollbar space-y-6 pr-1">
                <form onSubmit={handleUpdateTaskDetails} className="space-y-6">
                  <div className="space-y-4">
                    <label className="text-sm font-black text-[#4A3728] uppercase tracking-widest flex items-center gap-2">
                      <GripVertical className="w-5 h-5 text-[#BF5938]" /> 任务名称
                    </label>
                    <input
                      type="text"
                      value={editingTask.title}
                      onChange={(e) => setEditingTask({ ...editingTask, title: e.target.value })}
                      className="w-full bg-white border-2 border-[#E8D9C5] rounded-2xl px-6 py-4 focus:border-[#BF5938] outline-none transition-all font-black text-[#4A3728] text-lg shadow-sm"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-[#A67C52] ml-1">开始时间</label>
                      <div className="relative">
                        <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A67C52]" />
                        <input
                          type="time"
                          value={editingTask.startTime || '08:00'}
                          onChange={(e) => setEditingTask({ ...editingTask, startTime: e.target.value })}
                          className="w-full bg-white border-2 border-[#E8D9C5] rounded-xl pl-10 pr-4 py-3 focus:border-[#BF5938] outline-none transition-all font-bold text-[#4A3728] text-sm"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-[#A67C52] ml-1">预计时长 (h)</label>
                      <input
                        type="number"
                        step="0.1"
                        min="0.1"
                        value={editingTask.duration}
                        onChange={(e) => setEditingTask({ ...editingTask, duration: parseFloat(e.target.value) })}
                        className="w-full bg-white border-2 border-[#E8D9C5] rounded-xl px-4 py-3 focus:border-[#BF5938] outline-none transition-all font-bold text-[#4A3728] text-sm"
                      />
                    </div>
                  </div>

                  {/* Description */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-[#A67C52] ml-1">任务描述</label>
                    <textarea
                      value={editingTask.description || ''}
                      onChange={(e) => setEditingTask({ ...editingTask, description: e.target.value })}
                      placeholder="描述这个任务的详情..."
                      className="w-full bg-white border-2 border-[#E8D9C5] rounded-2xl px-5 py-3 focus:border-[#BF5938] outline-none transition-all font-bold text-[#4A3728] text-sm resize-none h-20"
                    />
                  </div>

                  {/* Repeat Days */}
                  <div className="bg-[#F0F4E8] p-4 rounded-2xl border border-[#B8C9A0]/50 space-y-3">
                    <div className="flex justify-between items-center">
                      <p className="text-[10px] font-black text-[#606C38] uppercase tracking-widest">每日重复法则 (自动添加到任务池)</p>
                      <button
                        type="button"
                        onClick={() => setEditingTask({ ...editingTask, repeatDays: editingTask.repeatDays?.length === 7 ? [] : [0, 1, 2, 3, 4, 5, 6] })}
                        className="text-[10px] font-bold text-[#606C38]/70 hover:text-[#606C38] transition-colors"
                      >
                        {editingTask.repeatDays?.length === 7 ? '全不选' : '全选'}
                      </button>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      {['日', '一', '二', '三', '四', '五', '六'].map((day, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            const prev = editingTask.repeatDays || [];
                            const next = prev.includes(idx) ? prev.filter(d => d !== idx) : [...prev, idx].sort();
                            setEditingTask({ ...editingTask, repeatDays: next });
                          }}
                          className={cn(
                            'w-8 h-8 rounded-xl flex items-center justify-center text-xs font-black border-2 transition-all hover:scale-105 active:scale-95',
                            (editingTask.repeatDays || []).includes(idx)
                              ? 'bg-[#606C38] text-white border-[#606C38] shadow-sm'
                              : 'bg-white text-[#A1887F] border-[#D4C5B0] hover:border-[#606C38]/30'
                          )}
                        >{day}</button>
                      ))}
                    </div>
                  </div>

                  {/* Goal Linking */}
                  <div className="bg-[#FDF9F0] p-4 rounded-2xl border-2 border-[#E8D9C5] space-y-3">
                    <p className="text-[10px] font-black text-[#A67C52] uppercase tracking-widest flex items-center gap-1.5 mb-2">
                      为哪个任务目标服务？ (完成后自动累加进度)
                    </p>
                    <div className="space-y-3">
                      <select
                        value={editingTask.linkedGoalId || ''}
                        onChange={(e) => setEditingTask({ ...editingTask, linkedGoalId: e.target.value })}
                        className="w-full bg-white border-2 border-[#D4C5B0] rounded-xl px-4 py-3 focus:border-[#BF5938] outline-none transition-all font-black text-[#4A3728] text-sm appearance-none"
                      >
                        <option value="">不关联任何目标</option>
                        {goals.filter(g => g.type === 'task' || g.type === 'skill').map(g => (
                          <option key={g.id} value={g.id}>{g.title} ({g.current}/{g.target})</option>
                        ))}
                      </select>

                      {editingTask.linkedGoalId && (
                        <div className="flex items-center gap-3">
                          <span className="text-[10px] font-black text-[#A67C52] whitespace-nowrap">此任务提供进度:</span>
                          <input
                            type="number"
                            min="0"
                            step="any"
                            value={editingTask.providedProgress || ''}
                            onChange={(e) => setEditingTask({ ...editingTask, providedProgress: parseFloat(e.target.value) || 0 })}
                            placeholder="输入数值"
                            className="flex-1 bg-white border-2 border-[#D4C5B0] rounded-xl px-3 py-2 text-sm font-black text-[#4A3728] outline-none focus:border-[#BF5938]"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* SMART Collapsible */}
                  {editingTask.smartData && (
                    <div className="space-y-2">
                      <button
                        type="button"
                        onClick={() => setShowSmartPanel(prev => !prev)}
                        className="w-full flex items-center justify-between bg-[#FDF6E3] border-2 border-[#D4C5B0]/50 px-5 py-3 rounded-2xl hover:border-[#BF5938]/50 transition-all group"
                      >
                        <span className="flex items-center gap-2 text-sm font-black text-[#BF5938]">
                          <Target className="w-4 h-4" /> 查看 SMART 定义详情
                        </span>
                        <span className="text-xs font-bold text-[#A67C52]">{showSmartPanel ? '收起 ▲' : '展开 ▼'}</span>
                      </button>
                      {showSmartPanel && (
                        <div className="bg-[#FDF6E3] p-4 rounded-3xl border-2 border-[#D4C5B0]/50 space-y-3">
                          {[
                            { label: 'S', full: '明确性', value: editingTask.smartData.s },
                            { label: 'M', full: '可衡量', value: editingTask.smartData.m },
                            { label: 'A', full: '可实现', value: editingTask.smartData.a },
                            { label: 'R', full: '相关性', value: editingTask.smartData.r },
                            { label: 'T', full: '时限性', value: editingTask.smartData.t },
                          ].filter(s => s.value).map(s => (
                            <div key={s.label} className="bg-white/60 p-3 rounded-2xl border border-[#D4C5B0]/30">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="w-5 h-5 rounded-lg bg-[#BF5938] text-white flex items-center justify-center text-[10px] font-black">{s.label}</span>
                                <span className="text-[10px] font-black text-[#4A3728]">{s.full}</span>
                              </div>
                              <p className="text-xs font-medium text-[#705C4E] leading-relaxed pl-1">{s.value}</p>
                            </div>
                          ))}
                          {/* Sub tasks inside the SMART panel */}
                          {editingTask.subTasks && editingTask.subTasks.length > 0 && (
                            <div className="pt-2 border-t border-[#D4C5B0]/40 space-y-2">
                              <p className="text-[10px] font-black text-[#BF5938] uppercase tracking-widest">子任务拆解</p>
                              {editingTask.subTasks.map((st, idx) => (
                                <div key={st.id} className="bg-white p-3 rounded-2xl border border-[#E8D9C5] flex items-center gap-3">
                                  <div className="w-5 h-5 rounded-full bg-[#BF5938]/10 flex items-center justify-center text-[#BF5938] font-black text-[10px]">{idx + 1}</div>
                                  <div className="flex-1">
                                    <p className="text-xs font-black text-[#4A3728]">{st.title}</p>
                                    <span className="text-[10px] font-bold text-[#8B7E74]">{st.duration}{st.unit === 'm' || st.unit === '分钟' ? '分钟' : '小时'}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-[#A67C52] ml-1">优先级</label>
                      <div className="grid grid-cols-2 gap-2">
                        {(['urgent-important', 'not-urgent-important', 'urgent-not-important', 'not-urgent-not-important'] as any[]).map(p => {
                          const theme = getPriorityTheme(p);
                          const isSelected = editingTask.priority === p;
                          return (
                            <button
                              key={p}
                              type="button"
                              onClick={() => setEditingTask({ ...editingTask, priority: p })}
                              className={cn(
                                "flex items-center justify-center p-2 border-2 rounded-xl transition-all",
                                isSelected ? "shadow-md scale-[1.02]" : "opacity-60 grayscale-[0.3] hover:opacity-100"
                              )}
                              style={{
                                backgroundColor: isSelected ? theme.bg : '#FDF9F0',
                                borderColor: isSelected ? theme.border : '#E8D9C5',
                                color: isSelected ? theme.text : '#8B7E74'
                              }}
                            >
                              <span className="font-bold text-[10px]">{getPriorityLabel(p)}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-[#A67C52] ml-1">状态</label>
                      <select
                        value={editingTask.status || (editingTask.completed ? 'completed' : 'pending')}
                        onChange={(e) => {
                          const status = e.target.value as any;
                          const completed = status === 'completed';
                          if (completed && !editingTask.completed) playHarvestSound(1);
                          setEditingTask({ ...editingTask, status, completed });
                        }}
                        className="w-full bg-white border-2 border-[#E8D9C5] rounded-xl px-4 py-3 focus:border-[#BF5938] outline-none transition-all font-black text-[#4A3728] text-sm appearance-none"
                      >
                        <option value="pending">待处理</option>
                        <option value="in-progress">专注于此</option>
                        <option value="completed">已收割</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => handleDeleteTask(editingTask.id)}
                      className="flex-1 py-4 bg-white text-red-500 border-2 border-[#D4C5B0] rounded-2xl font-black text-sm shadow-sm transition-all hover:bg-red-50 flex items-center justify-center gap-2"
                    >
                      <Trash2 className="w-5 h-5" /> 删除
                    </button>
                    <button
                      type="submit"
                      className="flex-[2] py-4 bg-[#BF5938] text-white border-2 border-[#4A3728] rounded-2xl font-black text-lg shadow-[3px_3px_0px_#4A3728] transition-all active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_#4A3728] flex items-center justify-center gap-2"
                    >
                      <Save className="w-5 h-5" /> 保存修改
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
