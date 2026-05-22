import React from 'react';
import { UserConfig, View } from '../types';
import { Sparkles, Target, Zap, Star, ArrowUpCircle, ChevronLeft } from 'lucide-react';
import { getCategoryTitle, getLevelUpRequirement } from '../lib/gameLogic';

interface CharacterStatsPageProps {
  userConfig: UserConfig;
  onNavigate: (view: View) => void;
}

export default function CharacterStatsPage({ userConfig, onNavigate }: CharacterStatsPageProps) {
  return (
    <div className="bg-[#FCF8F2] h-full flex flex-col overflow-hidden font-body">
      <header className="w-full bg-white/60 backdrop-blur-md border-b border-[#BF5938]/5 flex-shrink-0">
        <div className="flex items-center w-full px-4 py-3 max-w-7xl mx-auto">
          <button 
            onClick={() => onNavigate('settlement')}
            className="p-2 -ml-2 mr-2 hover:bg-[#BF5938]/10 rounded-full transition-colors"
          >
            <ChevronLeft className="w-6 h-6 text-[#BF5938]" />
          </button>
          <h1 className="font-bold text-lg text-[#4A3728]">人物境界与能力</h1>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-4 pt-4 pb-24 max-w-7xl mx-auto w-full no-scrollbar">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* 目标类别进度 */}
          {Object.entries(userConfig.gameState?.categories || {}).map(([category, state]) => {
            const req = getLevelUpRequirement(state.level);
            const progress = Math.min((state.xp / req) * 100, 100);
            return (
              <div key={category} className="bg-white p-5 rounded-3xl border-2 border-[#E5D9C2]/50 shadow-[0_4px_20px_-4px_rgba(107,142,35,0.05)] relative overflow-hidden group hover:border-[#6B8E23]/30 transition-colors">
                <div className="absolute top-0 right-0 w-24 h-24 bg-[#6B8E23]/5 rounded-full blur-2xl -mr-8 -mt-8 transition-all group-hover:bg-[#6B8E23]/10"></div>
                
                <div className="flex justify-between items-start mb-4 relative z-10">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-[#6B8E23]/10 flex items-center justify-center border border-[#6B8E23]/20">
                      <Target className="w-5 h-5 text-[#6B8E23]" />
                    </div>
                    <div>
                      <h4 className="font-black text-[#4A3728] text-base">{category}</h4>
                      <span className="inline-block px-2 py-0.5 bg-[#F2E8D9] text-[#8B7E74] rounded-md text-[10px] font-bold mt-1">
                        {getCategoryTitle(state.level)}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end">
                    <div className="flex items-baseline gap-1">
                      <span className="text-sm font-bold text-[#6B8E23]">Lv.</span>
                      <span className="text-2xl font-black text-[#6B8E23] leading-none">{state.level}</span>
                    </div>
                  </div>
                </div>

                <div className="relative z-10">
                  <div className="flex justify-between text-[10px] font-black text-[#8B7E74] mb-1.5 px-1">
                    <span>经验值</span>
                    <span>{state.xp} / {req}</span>
                  </div>
                  <div className="h-3 w-full bg-[#F2E8D9] rounded-full overflow-hidden shadow-inner">
                    <div className="h-full bg-gradient-to-r from-[#8FBC8F] to-[#6B8E23] rounded-full transition-all duration-1000 relative" style={{ width: `${progress}%` }}>
                      <div className="absolute inset-0 bg-white/20 w-full animate-[shimmer_2s_infinite]"></div>
                    </div>
                  </div>
                </div>

                {(state.availableTalentPoints > 0 || state.talents.length > 0) && (
                  <div className="mt-4 pt-4 border-t border-dashed border-[#E5D9C2] relative z-10">
                    {state.availableTalentPoints > 0 && (
                      <button className="w-full mb-3 py-2 bg-[#6B8E23]/10 hover:bg-[#6B8E23]/20 text-[#6B8E23] rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-colors border border-[#6B8E23]/20 animate-pulse">
                        <ArrowUpCircle className="w-4 h-4" />
                        分配天赋点 ({state.availableTalentPoints})
                      </button>
                    )}
                    {state.talents.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {state.talents.map(t => (
                          <div key={t.id} className="flex items-center gap-1 bg-white px-2 py-1 rounded-lg text-[10px] font-bold border border-[#E5D9C2] text-[#705C4E] shadow-sm">
                            <Star className="w-3 h-3 text-[#F5B041]" />
                            {t.name}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {/* 资源能力进度 */}
          {Object.entries(userConfig.gameState?.resources || {}).map(([resource, state]) => {
            const req = getLevelUpRequirement(state.level);
            const progress = Math.min((state.xp / req) * 100, 100);
            return (
              <div key={resource} className="bg-white p-5 rounded-3xl border-2 border-[#E5D9C2]/50 shadow-[0_4px_20px_-4px_rgba(191,89,56,0.05)] relative overflow-hidden group hover:border-[#BF5938]/30 transition-colors">
                <div className="absolute top-0 right-0 w-24 h-24 bg-[#BF5938]/5 rounded-full blur-2xl -mr-8 -mt-8 transition-all group-hover:bg-[#BF5938]/10"></div>
                
                <div className="flex justify-between items-start mb-4 relative z-10">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-[#BF5938]/10 flex items-center justify-center border border-[#BF5938]/20">
                      <Zap className="w-5 h-5 text-[#BF5938]" />
                    </div>
                    <div>
                      <h4 className="font-black text-[#4A3728] text-base">{resource}能力</h4>
                      <span className="inline-block px-2 py-0.5 bg-[#F2E8D9] text-[#8B7E74] rounded-md text-[10px] font-bold mt-1">
                        {getCategoryTitle(state.level)}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end">
                    <div className="flex items-baseline gap-1">
                      <span className="text-sm font-bold text-[#BF5938]">Lv.</span>
                      <span className="text-2xl font-black text-[#BF5938] leading-none">{state.level}</span>
                    </div>
                  </div>
                </div>

                <div className="relative z-10">
                  <div className="flex justify-between text-[10px] font-black text-[#8B7E74] mb-1.5 px-1">
                    <span>经验值</span>
                    <span>{state.xp} / {req}</span>
                  </div>
                  <div className="h-3 w-full bg-[#F2E8D9] rounded-full overflow-hidden shadow-inner">
                    <div className="h-full bg-gradient-to-r from-[#E67E22] to-[#BF5938] rounded-full transition-all duration-1000 relative" style={{ width: `${progress}%` }}>
                      <div className="absolute inset-0 bg-white/20 w-full animate-[shimmer_2s_infinite]"></div>
                    </div>
                  </div>
                </div>

                {(state.availableTalentPoints > 0 || state.talents.length > 0) && (
                  <div className="mt-4 pt-4 border-t border-dashed border-[#E5D9C2] relative z-10">
                    {state.availableTalentPoints > 0 && (
                      <button className="w-full mb-3 py-2 bg-[#BF5938]/10 hover:bg-[#BF5938]/20 text-[#BF5938] rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-colors border border-[#BF5938]/20 animate-pulse">
                        <ArrowUpCircle className="w-4 h-4" />
                        分配天赋点 ({state.availableTalentPoints})
                      </button>
                    )}
                    {state.talents.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {state.talents.map(t => (
                          <div key={t.id} className="flex items-center gap-1 bg-white px-2 py-1 rounded-lg text-[10px] font-bold border border-[#E5D9C2] text-[#705C4E] shadow-sm">
                            <Star className="w-3 h-3 text-[#F5B041]" />
                            {t.name}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
