import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User, Mail, Lock, ShieldCheck, Sparkles, ChevronRight, LayoutDashboard, History, Flag, Castle, CreditCard, CheckCircle2, Zap, X, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { UserConfig } from '../types';
import { auth } from '../lib/supabase';
import type { UserStatus } from '../vip/types';
import { ensureTrial } from '../vip/trial';

interface AuthPageProps {
  userConfig: UserConfig;
  onUpdateConfig: (config: UserConfig) => void;
  onLogin: () => void;
  userStatus: UserStatus;
  onUpdateStatus: (status: UserStatus) => void;
  onOpenPaywall: () => void;
}

export default function AuthPage({ userConfig, onUpdateConfig, onLogin, userStatus, onUpdateStatus, onOpenPaywall }: AuthPageProps) {
  const [mode, setMode] = useState<'login' | 'register' | 'membership' | 'profile'>(userConfig.isLoggedIn ? 'profile' : 'login');
  const [email, setEmail] = useState(userConfig.email || '');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState(userConfig.username || '庄园主');
  const [salary, setSalary] = useState(userConfig.monthlySalary.toString());
  const [avatar, setAvatar] = useState(userConfig.avatar || '👤');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const avatars = [
    { id: 'avatar-1', icon: 'https://api.dicebear.com/7.x/notionists/svg?seed=Felix&backgroundColor=fdf9f0', label: '默认' },
    { id: 'avatar-2', icon: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Destiny&backgroundColor=fdf9f0', label: '灵狐' },
    { id: 'avatar-3', icon: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Bandit&backgroundColor=fdf9f0', label: '领主' },
    { id: 'avatar-4', icon: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Chloe&backgroundColor=fdf9f0', label: '智枭' },
    { id: 'avatar-5', icon: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Mimi&backgroundColor=fdf9f0', label: '贤者' }
  ];

  const renderAvatar = (avatarStr: string) => {
    if (avatarStr.startsWith('http')) {
      return <img src={avatarStr} alt="avatar" className="w-full h-full object-cover" />;
    }
    return <span className="text-2xl leading-none">{avatarStr}</span>;
  };

  const handleAuth = async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      if (mode === 'register') {
        const { data, error } = await auth.signUp(email, password, { username, salary: parseFloat(salary) || 0, avatar });
        if (error) throw error;
        alert('注册成功，请检查邮箱进行验证（如果开启了邮箱验证）。');
        setMode('login');
      } else {
        const { data, error } = await auth.signIn(email, password);
        if (error) throw error;
        
        const user = data.user;
        const nowIso = new Date().toISOString();
        const registeredAt = userConfig.registeredAt || userStatus.registeredAt || nowIso;
        const nextStatus = ensureTrial({
          ...userStatus,
          registeredAt,
        });
        onUpdateStatus(nextStatus);
        onUpdateConfig({
          ...userConfig,
          monthlySalary: user?.user_metadata?.salary || parseFloat(salary) || 0,
          isLoggedIn: true,
          email: user?.email || email,
          username: user?.user_metadata?.username || username || '庄园主',
          avatar: user?.user_metadata?.avatar || avatar,
          registeredAt: nextStatus.registeredAt,
          trialEndsAt: nextStatus.trialEndsAt,
          isPremium: nextStatus.isVIP,
        });
        onLogin();
      }
    } catch (err: any) {
      setErrorMsg(err.message || '操作失败');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveProfile = () => {
    onUpdateConfig({
      ...userConfig,
      monthlySalary: parseFloat(salary) || 0,
      email,
      username,
      avatar
    });
    onLogin();
  };

  const handleLogout = async () => {
    await auth.signOut();
    onUpdateConfig({
      ...userConfig,
      isLoggedIn: false,
    });
    setMode('login');
  };

  const handleSubscribe = () => {
    onOpenPaywall();
  };

  return (
    <div className="bg-[#FDF9F0] min-h-screen flex flex-col items-center justify-center p-6 pb-32">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-[3rem] p-10 shadow-2xl border border-[#BF5938]/10 relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-2 bg-[#BF5938]/20" />
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-[#BF5938]/5 rounded-full blur-3xl" />

        {userConfig.isLoggedIn && (
          <button 
            onClick={onLogin}
            className="absolute top-6 right-6 p-2 text-[#A67C52] hover:text-[#BF5938] hover:bg-[#BF5938]/10 rounded-full transition-colors z-10"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-[#BF5938] rounded-[2rem] mb-6 shadow-xl shadow-[#BF5938]/20 text-4xl overflow-hidden">
            {mode === 'profile' ? renderAvatar(avatar) : <User className="w-10 h-10 text-white" />}
          </div>
          <h2 className="text-3xl font-black text-[#BF5938] tracking-tighter">
            {mode === 'login' ? '欢迎回来' : mode === 'register' ? '加入聚落' : mode === 'profile' ? '个人界面' : '会员订阅'}
          </h2>
          <p className="text-[#A67C52] text-sm font-bold tracking-widest uppercase mt-2">
            {mode === 'login' ? '开启今日的时间经营' : mode === 'register' ? '开始你的成长之旅' : mode === 'profile' ? '管理您的庄园账户' : '解锁高级经营特权'}
          </p>
          {errorMsg && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs font-bold">
              {errorMsg}
            </div>
          )}
        </div>

        <AnimatePresence mode="wait">
          {mode === 'profile' ? (
            <motion.div 
              key="profile"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-6"
            >
              <div className="space-y-4 mb-6">
                <label className="text-[10px] font-black uppercase tracking-widest text-[#A67C52] ml-1">选择形象</label>
                <div className="flex flex-wrap justify-center items-center gap-3">
                  {avatars.map((av) => (
                    <button
                      key={av.id}
                      onClick={() => setAvatar(av.icon)}
                      className={cn(
                        "w-12 h-12 rounded-xl flex items-center justify-center text-xl transition-all overflow-hidden",
                        avatar === av.icon ? "bg-[#BF5938] border-2 border-[#4A3728] shadow-[2px_2px_0px_#4A3728] scale-110" : "bg-[#FDF6E3] border-2 border-[#E8D9C5] opacity-60 hover:opacity-100"
                      )}
                    >
                      {renderAvatar(av.icon)}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-[#A67C52] ml-1">庄园主名称</label>
                <div className="relative">
                  <User className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-[#A67C52]" />
                  <input 
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="您的称呼"
                    className="w-full bg-[#FDF6E3] border-2 border-[#E8D9C5] rounded-2xl pl-16 pr-6 py-5 focus:border-[#BF5938] outline-none transition-all font-bold text-[#4A3728]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-[#A67C52] ml-1">邮箱地址</label>
                <div className="relative">
                  <Mail className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-[#A67C52]" />
                  <input 
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="w-full bg-[#FDF6E3] border-2 border-[#E8D9C5] rounded-2xl pl-16 pr-6 py-5 focus:border-[#BF5938] outline-none transition-all font-bold text-[#4A3728]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-[#A67C52] ml-1">平均月薪 (用于结算收益)</label>
                <div className="relative">
                  <CreditCard className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-[#A67C52]" />
                  <input 
                    type="number"
                    value={salary}
                    onChange={(e) => setSalary(e.target.value)}
                    placeholder="例如: 10000"
                    className="w-full bg-[#FDF6E3] border-2 border-[#E8D9C5] rounded-2xl pl-16 pr-6 py-5 focus:border-[#BF5938] outline-none transition-all font-bold text-[#4A3728]"
                  />
                </div>
              </div>

              <button 
                onClick={handleSaveProfile}
                className="w-full bg-[#BF5938] text-white py-6 rounded-[2rem] font-black text-2xl shadow-xl shadow-[#BF5938]/20 hover:scale-[1.02] active:scale-95 transition-all mt-6 flex items-center justify-center gap-3"
              >
                保存修改
                <CheckCircle2 className="w-6 h-6" />
              </button>

              <div className="text-center space-y-4">
                <button 
                  onClick={handleLogout}
                  className="text-sm font-bold text-red-500 hover:text-red-600 transition-colors"
                >
                  退出登录
                </button>
                <div className="h-px bg-[#BF5938]/10 w-full" />
                <button 
                  onClick={() => setMode('membership')}
                  className="flex items-center justify-center gap-2 w-full py-4 rounded-2xl border-2 border-[#BF5938]/20 text-[#BF5938] font-black text-sm hover:bg-[#BF5938]/5 transition-all"
                >
                  <Sparkles className="w-4 h-4" />
                  查看会员特权
                </button>
              </div>
            </motion.div>
          ) : mode !== 'membership' ? (
            <motion.div 
              key="auth"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-6"
            >
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-[#A67C52] ml-1">邮箱地址</label>
                <div className="relative">
                  <Mail className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-[#A67C52]" />
                  <input 
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="w-full bg-[#FDF6E3] border-2 border-[#E8D9C5] rounded-2xl pl-16 pr-6 py-5 focus:border-[#BF5938] outline-none transition-all font-bold text-[#4A3728]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-[#A67C52] ml-1">登录密码</label>
                <div className="relative">
                  <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-[#A67C52]" />
                  <input 
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-[#FDF6E3] border-2 border-[#E8D9C5] rounded-2xl pl-16 pr-6 py-5 focus:border-[#BF5938] outline-none transition-all font-bold text-[#4A3728]"
                  />
                </div>
              </div>

              {mode === 'register' && (
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-[#A67C52] ml-1">平均月薪 (用于结算收益)</label>
                  <div className="relative">
                    <CreditCard className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-[#A67C52]" />
                    <input 
                      type="number"
                      value={salary}
                      onChange={(e) => setSalary(e.target.value)}
                      placeholder="例如: 10000"
                      className="w-full bg-[#FDF6E3] border-2 border-[#E8D9C5] rounded-2xl pl-16 pr-6 py-5 focus:border-[#BF5938] outline-none transition-all font-bold text-[#4A3728]"
                    />
                  </div>
                </div>
              )}

              <button 
                onClick={handleAuth}
                disabled={isLoading}
                className="w-full bg-[#BF5938] text-white py-6 rounded-[2rem] font-black text-2xl shadow-xl shadow-[#BF5938]/20 hover:scale-[1.02] active:scale-95 transition-all mt-6 flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : mode === 'login' ? '立即登录' : '创建账户'}
                {!isLoading && <ChevronRight className="w-6 h-6" />}
              </button>

              <div className="text-center space-y-4">
                <button 
                  onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
                  className="text-sm font-bold text-[#A67C52] hover:text-[#BF5938] transition-colors"
                >
                  {mode === 'login' ? '还没有账户？立即注册' : '已有账户？返回登录'}
                </button>
                <div className="h-px bg-[#BF5938]/10 w-full" />
                <button 
                  onClick={() => setMode('membership')}
                  className="flex items-center justify-center gap-2 w-full py-4 rounded-2xl border-2 border-[#BF5938]/20 text-[#BF5938] font-black text-sm hover:bg-[#BF5938]/5 transition-all"
                >
                  <Sparkles className="w-4 h-4" />
                  查看会员特权
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="membership"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="bg-[#BF5938]/5 p-6 rounded-[2rem] border-2 border-[#BF5938]/10">
                <div className="flex items-center gap-3 mb-4">
                  <Zap className="w-6 h-6 text-[#BF5938]" />
                  <h4 className="font-black text-[#BF5938]">高级会员特权</h4>
                </div>
                <ul className="space-y-4">
                  {[
                    '无限资产目标追踪',
                    'AI 深度任务拆解评估',
                    '多设备云同步 (Mock)',
                    '专属结算动画与音效',
                    '每日成长报告生成'
                  ].map((feature, i) => (
                    <li key={i} className="flex items-center gap-3 text-sm font-bold text-[#705C4E]">
                      <CheckCircle2 className="w-4 h-4 text-[#606C38]" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="text-center">
                <p className="text-3xl font-black text-[#4A3728] mb-1">¥29.00 <span className="text-sm text-[#A67C52]">/ 月</span></p>
                <p className="text-xs font-bold text-[#A67C52] mb-8">随时取消，开启高效生活</p>
                
                <button 
                  onClick={handleSubscribe}
                  className="w-full bg-[#BF5938] text-white py-6 rounded-[2rem] font-black text-2xl shadow-xl shadow-[#BF5938]/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3"
                >
                  立即订阅
                  <Sparkles className="w-6 h-6" />
                </button>
                
                <button 
                  onClick={() => setMode('login')}
                  className="mt-6 text-sm font-bold text-[#A67C52] hover:text-[#BF5938] transition-colors"
                >
                  返回登录
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
