import { motion } from 'motion/react';
import { BookOpen, Castle, Sprout, Coins, Zap, Star, LayoutDashboard, ChevronRight, Info, HelpCircle } from 'lucide-react';
import { View } from '../types';

interface ManualPageProps {
  onNavigate: (view: View) => void;
}

export default function ManualPage({ onNavigate }: ManualPageProps) {
  const mechanics = [
    {
      title: '庄园等级 (Manor Level)',
      desc: '代表你的长期成长。随着金币积累和里程碑达成，庄园会不断升级，解锁更多装饰。',
      icon: <Castle className="w-6 h-6 text-[#BF5938]" />,
      image: 'https://picsum.photos/seed/castle/400/300'
    },
    {
      title: '能量 (Energy)',
      desc: '农场的“肥料”。通过完成任务获得，优先级越高、耗时越长的任务提供的能量越多。',
      icon: <Zap className="w-6 h-6 text-yellow-500" />,
      image: 'https://picsum.photos/seed/energy/400/300'
    },
    {
      title: '金币 (Gold)',
      desc: '你的“收成”。由基础薪资、副业收入及任务能量转化而成，用于达成资产目标。',
      icon: <Coins className="w-6 h-6 text-yellow-600" />,
      image: 'https://picsum.photos/seed/gold/400/300'
    },
    {
      title: '土地肥力 (SMART)',
      desc: '任务执行质量。高质量的SMART拆解能保持土地肥沃，结算时获得更高金币加成。',
      icon: <Sprout className="w-6 h-6 text-[#606C38]" />,
      image: 'https://picsum.photos/seed/sprout/400/300'
    }
  ];

  return (
    <div className="bg-[#BF5938] h-full flex flex-col overflow-hidden font-body">
      <header className="bg-[#BF5938]/90 backdrop-blur-md border-b border-white/20 flex-shrink-0">
        <div className="flex justify-between items-center w-full px-4 py-3 max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <BookOpen className="text-white w-5 h-5" />
            <h1 className="font-bold text-sm uppercase tracking-widest text-white">庄园经营指南</h1>
          </div>
          <button 
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 text-white font-bold text-xs hover:bg-white/20 transition-all border border-white/20"
          >
            <LayoutDashboard className="w-4 h-4" />
            返回
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-4 pt-6 no-scrollbar pb-24">
        <section className="text-center mb-10">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="inline-flex items-center justify-center w-24 h-24 bg-white rounded-[2rem] shadow-sm border-2 border-white/20 mb-4"
          >
            <BookOpen className="w-12 h-12 text-[#BF5938]" />
          </motion.div>
          <h2 className="text-2xl font-black text-white mb-2">欢迎来到你的生产力庄园</h2>
          <p className="text-white/80 text-base max-w-xl mx-auto leading-relaxed">
            在这里，你的每一次努力都是在播种。通过科学的 SMART 拆解和高效的时间管理，你将把荒芜的土地变成繁荣的庄园。
          </p>
        </section>

        <section className="mb-12">
          <h3 className="text-sm font-black text-white uppercase tracking-widest mb-6 flex items-center gap-2">
            <HelpCircle className="w-4 h-4" /> 核心机制
          </h3>
          <div className="grid grid-cols-1 gap-4">
            {mechanics.map((m, i) => (
              <motion.div 
                key={i}
                initial={{ y: 10, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="bg-white rounded-2xl p-5 border border-[#D7CCC8]/50 shadow-sm hover:shadow-md hover:border-[#BF5938]/30 transition-all group flex flex-col sm:flex-row gap-4"
              >
                <div className="flex items-center gap-3 sm:flex-col sm:items-start">
                  <div className="w-12 h-12 bg-[#FDF9F0] rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm">
                    {m.icon}
                  </div>
                  <h4 className="font-bold text-lg text-[#453C38]">{m.title}</h4>
                </div>
                <div className="flex-1 flex items-center">
                  <p className="text-[#705C4E] text-base leading-relaxed">{m.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        <section className="bg-white/10 border border-white/20 rounded-[2rem] p-8 text-white relative overflow-hidden mb-10 shadow-xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full -ml-24 -mb-24 blur-3xl" />
          <div className="relative z-10">
            <h3 className="text-sm font-black text-white uppercase tracking-widest mb-6">操作指南</h3>
            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center text-sm font-black flex-shrink-0 text-[#BF5938] shadow-lg">1</div>
                <div>
                  <h5 className="font-bold text-lg mb-1 text-white">播种目标</h5>
                  <p className="text-white/80 text-base leading-relaxed">在“SMART 拆解”页面输入你的目标，并按照五个维度进行详细定义。这能确保你的目标是清晰且可实现的。</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center text-sm font-black flex-shrink-0 text-[#BF5938] shadow-lg">2</div>
                <div>
                  <h5 className="font-bold text-lg mb-1 text-white">日常耕耘</h5>
                  <p className="text-white/80 text-base leading-relaxed">在“时间轴”页面将拆解好的任务拖入你的日程。完成任务时，记得点击“收割”按钮，你会听到清脆的收割音效！</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center text-sm font-black flex-shrink-0 text-[#BF5938] shadow-lg">3</div>
                <div>
                  <h5 className="font-bold text-lg mb-1 text-white">每日结算</h5>
                  <p className="text-white/80 text-base leading-relaxed">每晚入睡前，进行“主动结算”。系统会统计你一天的产出，并将其转化为金币存入你的庄园金库。</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="mb-10 text-center">
          <button 
            onClick={() => onNavigate('dashboard')}
            className="bg-white text-[#BF5938] px-8 py-4 rounded-full font-black text-base shadow-xl shadow-black/10 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 mx-auto"
          >
            开始我的庄园之旅
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </main>
    </div>
  );
}
