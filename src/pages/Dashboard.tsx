import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'motion/react';
import CheckoutModal from '../components/CheckoutModal';
import { 
  Plus, 
  Settings, 
  ExternalLink, 
  Eye, 
  MousePointer2, 
  TrendingUp, 
  Palette,
  LogOut,
  ChevronRight,
  Link2,
  Sparkles,
  ArrowRight,
  Zap
} from 'lucide-react';

export default function Dashboard() {
  const { profile, logout } = useAuth();
  const navigate = useNavigate();
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  if (!profile) return null;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      <CheckoutModal 
        isOpen={isCheckoutOpen} 
        onClose={() => setIsCheckoutOpen(false)}
        onSuccess={() => {
          // Success handled in modal
        }}
      />
      {/* Sidebar / Nav */}
      <nav className="border-b border-white/5 bg-slate-900/50 backdrop-blur-3xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-8 h-24 flex items-center justify-between">
          <div className="flex items-center gap-5 group cursor-pointer" onClick={() => navigate('/')}>
            <div className="w-12 h-12 bg-white text-black rounded-2xl flex items-center justify-center shadow-2xl transition-all group-hover:scale-105">
              <Link2 className="w-7 h-7" />
            </div>
            <div className="hidden sm:block">
              <p className="text-[10px] text-orange-500 uppercase tracking-[0.3em] font-black mb-0.5">Console Admin</p>
              <p className="font-display font-black text-xl tracking-tight uppercase">AplyPro {profile.isPro && <span className="text-orange-500 ml-1">★ PRO</span>}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
             {!profile.isPro && (
               <button 
                 onClick={() => setIsCheckoutOpen(true)}
                 className="hidden md:flex items-center gap-2 bg-orange-500 text-white px-5 py-2.5 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-orange-600 transition-all shadow-lg shadow-orange-500/20"
               >
                 <Zap className="w-4 h-4 fill-current" /> Seja Pro
               </button>
             )}
             <button 
              onClick={() => navigate(`/${profile.username}`)}
              className="px-6 py-3 bg-white/5 border border-white/10 rounded-2xl flex items-center gap-3 hover:bg-white/10 hover:border-white/20 transition-all font-bold text-sm group"
            >
              <Eye className="w-4 h-4 text-orange-500" />
              <span className="hidden sm:inline">Ver Perfil Público</span>
            </button>
            <button 
              onClick={logout}
              className="p-3 bg-white/5 border border-white/10 rounded-2xl text-slate-500 hover:text-red-400 hover:border-red-400/50 transition-all"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-8 py-16">
        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-10 mb-20">
          <div>
            <h1 className="text-5xl font-display font-black tracking-tighter uppercase italic">
              Olá, <span className="text-orange-500">{profile.displayName.split(' ')[0]}</span>
            </h1>
            <p className="text-slate-500 mt-3 text-lg font-medium">Seu ecossistema profissional em <span className="text-white border-b border-orange-500/50 pb-0.5">aply.pro/{profile.username}</span></p>
          </div>
          <div className="flex gap-4 w-full md:w-auto">
            {!profile.isPro && (
              <button 
                onClick={() => setIsCheckoutOpen(true)}
                className="flex-1 md:flex-none border border-orange-500/30 text-orange-500 px-10 py-5 rounded-2xl font-black text-lg flex items-center justify-center gap-3 hover:bg-orange-500 hover:text-white transition-all shadow-xl"
              >
                <Zap className="w-6 h-6" />
                Upgrade Pro
              </button>
            )}
            <button 
              onClick={() => navigate('/editor')}
              className="flex-1 md:flex-none bg-white text-black px-10 py-5 rounded-2xl font-black text-lg flex items-center justify-center gap-3 hover:bg-orange-500 hover:text-white transition-all shadow-2xl hover:-translate-y-1"
            >
              <Plus className="w-6 h-6" />
              Novo Link
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {[
            { label: 'Total Engagement', value: '1,280', icon: Eye, color: 'text-blue-500', trend: '+12%' },
            { label: 'Click Through', value: '645', icon: MousePointer2, color: 'text-orange-500', trend: '+8%' },
            { label: 'Growth Index', value: '12.4%', icon: TrendingUp, color: 'text-emerald-500', trend: '+2%' },
            { label: 'AI CV Status', value: profile.cvImproved ? 'Elite' : 'Pendente', icon: Sparkles, color: 'text-purple-500', trend: '' }
          ].map((stat, i) => (
            <div key={i} className="glass p-8 rounded-[3rem] relative overflow-hidden group hover:bg-white/[0.05] transition-all">
              <div className="flex justify-between items-start mb-6">
                <div className={`p-4 bg-white/5 rounded-2xl ${stat.color} shadow-inner`}>
                  <stat.icon className="w-6 h-6" />
                </div>
                {stat.trend && (
                  <span className="text-[10px] font-black bg-emerald-500/20 text-emerald-500 px-3 py-1 rounded-full uppercase tracking-widest">{stat.trend}</span>
                )}
              </div>
              <p className="text-slate-500 text-xs font-black uppercase tracking-widest mb-2">{stat.label}</p>
              <p className="text-4xl font-display font-black text-white">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Action Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="bg-gradient-to-br from-slate-900 to-slate-950 p-10 rounded-[3.5rem] border border-white/5 relative overflow-hidden group shadow-2xl">
            <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-orange-500/10 rounded-full blur-3xl group-hover:scale-150 transition-all duration-700" />
            <div className="w-16 h-16 bg-white/5 rounded-3xl flex items-center justify-center mb-8">
              <Settings className="w-8 h-8 text-orange-500" />
            </div>
            <h2 className="text-3xl font-display font-black mb-4 uppercase italic tracking-tighter">Identity Editor</h2>
            <p className="text-slate-500 mb-10 max-w-sm font-medium leading-relaxed">Gerencie seu perfil, links sociais e identidades visuais com precisão cirúrgica.</p>
            <button 
              onClick={() => navigate('/editor')}
              className="w-full bg-white text-black py-5 rounded-2xl font-black text-lg flex items-center justify-center gap-3 hover:bg-orange-500 hover:text-white transition-all shadow-xl"
            >
              Ajustar Perfil <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="bg-gradient-to-br from-slate-900 to-slate-950 p-10 rounded-[3.5rem] border border-white/5 relative overflow-hidden group shadow-2xl">
            <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl group-hover:scale-150 transition-all duration-700" />
            <div className="w-16 h-16 bg-white/5 rounded-3xl flex items-center justify-center mb-8">
              <Palette className="w-8 h-8 text-blue-500" />
            </div>
            <h2 className="text-3xl font-display font-black mb-4 uppercase italic tracking-tighter">Engine Temas</h2>
            <p className="text-slate-500 mb-10 max-w-sm font-medium leading-relaxed">Altere a atmosfera do seu perfil instantaneamente com presets de design global.</p>
            <button 
               onClick={() => navigate('/editor')}
              className="w-full glass py-5 rounded-2xl font-black text-lg flex items-center justify-center gap-3 hover:bg-white/10 transition-all shadow-xl"
            >
              Visual Factory <Palette className="w-5 h-5 text-blue-500" />
            </button>
          </div>

          <div className="bg-white text-black p-1 (hidden border for gradient effect) bg-gradient-to-br from-orange-400 to-orange-600 rounded-[3.5rem] p-1 shadow-[0_30px_60px_-15px_rgba(249,115,22,0.4)]">
            <div className="bg-slate-950 p-10 rounded-[3.3rem] h-full relative overflow-hidden group">
              <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-white/5 rounded-full blur-3xl group-hover:scale-150 transition-all duration-700" />
              <div className="w-16 h-16 bg-orange-500/10 rounded-3xl flex items-center justify-center mb-8">
                <Sparkles className="w-8 h-8 text-orange-500" />
              </div>
              <h2 className="text-3xl font-display font-black mb-4 uppercase italic tracking-tighter text-white">IA Recruitment</h2>
              <p className="text-slate-500 mb-10 max-w-sm font-medium leading-relaxed">Nossa IA de elite analisa e reescreve seu currículo para maximizar sua aprovação.</p>
              <button 
                 onClick={() => navigate('/editor')}
                className="w-full bg-orange-500 text-white py-5 rounded-2xl font-black text-lg flex items-center justify-center gap-3 hover:bg-orange-600 transition-all shadow-2xl"
              >
                Otimizar CV <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Quick Tips */}
        <div className="mt-20 glass p-8 rounded-[2.5rem] flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-emerald-500" />
            </div>
            <p className="text-sm font-bold text-slate-400 tracking-tight">Complete seu perfil em 100% para aumentar o engajamento em <span className="text-white">45%</span>.</p>
          </div>
          <button className="text-xs font-black uppercase tracking-widest text-orange-500 hover:text-white transition-colors">Ver tutorial completo</button>
        </div>
      </main>
    </div>
  );
}
