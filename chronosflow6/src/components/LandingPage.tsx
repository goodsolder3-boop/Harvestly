import { motion } from 'motion/react';
import { Trees, ArrowRight, Trophy, Egg, Home, Calendar, Leaf } from 'lucide-react';

interface LandingPageProps {
  onStart: () => void;
}

export default function LandingPage({ onStart }: LandingPageProps) {
  return (
    <main className="relative h-[100dvh] w-full flex flex-col lg:flex-row items-center justify-center overflow-hidden p-4 sm:p-6 md:p-12 bg-gradient-to-br from-[#F2EAE0] via-[#FDF9F0] to-[#EAE0D3]">
      <div className="absolute top-[-10%] right-[-5%] w-64 h-64 md:w-[32rem] md:h-[32rem] bg-[#BF5938]/15 rounded-full blur-[60px] md:blur-[100px] pointer-events-none mix-blend-multiply"></div>
      <div className="absolute bottom-[-10%] left-[-5%] w-64 h-64 md:w-[32rem] md:h-[32rem] bg-[#8d6e63]/15 rounded-full blur-[60px] md:blur-[100px] pointer-events-none mix-blend-multiply"></div>
      
      <div className="z-10 w-full max-w-6xl grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6 md:gap-12 items-center">
        <div className="md:col-span-7 flex flex-col space-y-4 md:space-y-10">
          <div className="hidden sm:flex items-center space-x-3 justify-center md:justify-start">
            <div className="w-10 h-10 md:w-14 md:h-14 bg-[#BF5938] rounded-xl md:rounded-[1.25rem] flex items-center justify-center shadow-xl shadow-[#BF5938]/20 transform rotate-[-3deg]">
              <Trees className="text-white w-6 h-6 md:w-8 md:h-8" />
            </div>
            <span className="font-bold text-xl md:text-2xl tracking-tight text-[#BF5938]">Chronos Flow</span>
          </div>
          
          <div className="space-y-2 md:space-y-6 text-center md:text-left mt-2 sm:mt-0">
            <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-[#3e2723] leading-[1.15] tracking-tighter">
              将你的拖延 <br className="hidden sm:block" />
              <span className="sm:hidden"> </span>种成一片灿烂的<span className="text-[#BF5938]">农田</span>
            </h1>
            <p className="text-[#6d4c41] text-xs sm:text-sm md:text-lg lg:text-xl max-w-lg leading-relaxed mx-auto md:mx-0">
              <span className="hidden sm:inline">“种一棵树最好的时间是十年前，其次是现在。”<br/></span>
              将深度工作转化为数字资产。在建立你的数字聚落的同时，享受宁静且高效的生活。
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:gap-4 max-w-sm sm:max-w-md mx-auto md:mx-0 md:max-w-none">
            <div className="bg-white/70 backdrop-blur-md p-3 sm:p-4 md:p-6 rounded-2xl md:rounded-3xl flex flex-col space-y-1 md:space-y-3 transition-all hover:shadow-xl hover:-translate-y-1 border-2 border-white text-left shadow-lg shadow-black/5">
              <div className="w-8 h-8 md:w-10 md:h-10 bg-[#BF5938]/10 rounded-lg md:rounded-xl flex items-center justify-center">
                <Leaf className="text-[#BF5938] w-4 h-4 md:w-6 md:h-6" />
              </div>
              <h3 className="font-bold text-xs sm:text-sm md:text-lg text-[#3e2723]">游戏化耕耘</h3>
              <p className="text-[#6d4c41] text-[10px] md:text-sm">为每一小时的专注赢得种子，让你的庄园繁荣。</p>
            </div>
            <div className="bg-white/70 backdrop-blur-md p-3 sm:p-4 md:p-6 rounded-2xl md:rounded-3xl flex flex-col space-y-1 md:space-y-3 transition-all hover:shadow-xl hover:-translate-y-1 border-2 border-white text-left shadow-lg shadow-black/5">
              <div className="w-8 h-8 md:w-10 md:h-10 bg-[#8d6e63]/10 rounded-lg md:rounded-xl flex items-center justify-center">
                <Egg className="text-[#8d6e63] w-4 h-4 md:w-6 md:h-6" />
              </div>
              <h3 className="font-bold text-xs sm:text-sm md:text-lg text-[#3e2723]">成长分析</h3>
              <p className="text-[#6d4c41] text-[10px] md:text-sm">通过柔和的报表图示，观察你的专注周期与成效。</p>
            </div>
          </div>
        </div>

        <div className="md:col-span-5 relative w-full max-w-sm sm:max-w-md mx-auto mt-2 sm:mt-4 md:mt-0">
          <div className="bg-white/90 backdrop-blur-2xl p-5 sm:p-6 md:p-10 rounded-[1.5rem] md:rounded-3xl shadow-[0_20px_60px_-15px_rgba(191,89,56,0.15)] border border-white">
            <div className="space-y-4 md:space-y-8">
              <div className="text-center md:text-left hidden sm:block">
                <h2 className="text-lg md:text-2xl font-bold text-[#3e2723]">欢迎回来</h2>
                <p className="text-[#6d4c41] mt-1 text-xs md:text-base">准备好继续打理你的聚落了吗？</p>
              </div>

              <div className="space-y-2 sm:space-y-3 md:space-y-4">
                <button 
                  onClick={onStart}
                  className="w-full py-2.5 sm:py-3 md:py-4 px-6 bg-[#BF5938] text-white rounded-xl md:rounded-2xl font-bold text-sm md:text-lg flex items-center justify-center space-x-2 shadow-lg shadow-[#BF5938]/30 hover:opacity-90 transition-all active:scale-95"
                >
                  <span>立即开始</span>
                  <ArrowRight className="w-4 h-4 md:w-5 md:h-5" />
                </button>
                <button className="w-full py-2.5 sm:py-3 md:py-4 px-6 bg-[#f0e4df] text-[#3e2723] rounded-xl md:rounded-2xl font-bold text-sm md:text-lg flex items-center justify-center space-x-2 hover:bg-[#eaddcf] transition-all active:scale-95 border border-[#d7ccc8]/20">
                  <span>登录</span>
                </button>
              </div>

              <div className="flex items-center py-1">
                <div className="flex-grow h-px bg-[#d7ccc8]/30"></div>
                <span className="px-3 md:px-4 text-[10px] md:text-xs text-[#a1887f] uppercase tracking-widest">或</span>
                <div className="flex-grow h-px bg-[#d7ccc8]/30"></div>
              </div>

              <div className="relative group cursor-pointer">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-[#BF5938] to-[#8d6e63] rounded-xl md:rounded-3xl blur opacity-10 group-hover:opacity-20 transition-opacity"></div>
                <div className="relative bg-white/90 p-3 md:p-5 rounded-xl md:rounded-2xl flex items-start space-x-3 md:space-x-4 border border-[#eaddcf]">
                  <div className="p-2 md:p-3 bg-[#BF5938]/10 rounded-lg md:rounded-xl flex-shrink-0">
                    <Trophy className="text-[#BF5938] w-4 h-4 md:w-6 md:h-6" />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-bold text-xs md:text-base text-[#3e2723]">创始会员计划</span>
                    <p className="text-[10px] md:text-xs text-[#6d4c41] mt-0.5 md:mt-1 leading-relaxed line-clamp-2">尊享专属农场装饰、早期功能访问，以及深度效率分析。</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
