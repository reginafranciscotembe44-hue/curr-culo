import React from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { ArrowRight, Link2, Sparkles, Layout, BarChart3, Shield, CheckCircle2, X } from 'lucide-react';

export default function LandingPage() {
  const { signIn } = useAuth();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-orange-500 selection:text-white overflow-hidden font-sans">
      {/* Background decoration */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-5%] w-[60vw] h-[60vw] bg-orange-500/5 blur-[150px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[50vw] h-[50vw] bg-blue-500/5 blur-[150px] rounded-full" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[100vw] h-[100vh] bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.02]" />
      </div>

      {/* Nav */}
      <nav className="relative z-50 flex items-center justify-between px-8 py-10 max-w-7xl mx-auto">
        <div className="flex items-center gap-3 group cursor-pointer">
          <div className="w-12 h-12 bg-white text-black rounded-2xl flex items-center justify-center shadow-2xl transition-transform group-hover:rotate-6">
            <Link2 className="w-7 h-7" />
          </div>
          <span className="text-3xl font-display font-black tracking-tighter uppercase italic">AplyPro</span>
        </div>
        <button 
          onClick={signIn}
          className="bg-white/5 border border-white/10 backdrop-blur-md text-white px-8 py-3 rounded-2xl font-bold hover:bg-white hover:text-black transition-all duration-500 active:scale-95 shadow-xl"
        >
          Acessar Plataforma
        </button>
      </nav>

      {/* Hero */}
      <main className="relative z-10 max-w-7xl mx-auto px-8 pt-24 pb-40">
        <div className="flex flex-col items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="inline-flex items-center gap-2 px-5 py-2 glass rounded-full text-xs font-black uppercase tracking-[0.3em] mb-10 text-orange-500 border border-orange-500/20">
              <Sparkles className="w-3 h-3" /> Inteligência de Carreira de Elite
            </span>
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="text-[12vw] sm:text-[10vw] lg:text-[7vw] font-display font-black leading-[0.85] tracking-tight uppercase mb-10 text-center"
          >
            Sua Carreira <br />
            <span className="text-white/20 outline-text">Evoluída pela IA.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 1 }}
            className="text-slate-400 text-xl sm:text-2xl max-w-3xl mx-auto mb-16 text-center leading-relaxed font-medium"
          >
            A plataforma definitiva de bio-link e otimização de currículos para 
            <span className="text-white"> profissionais que não aceitam o comum.</span> 
            Garanta o seu espaço nas empresas de elite.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6, type: "spring", stiffness: 100 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-6"
          >
            <button 
              onClick={signIn}
              className="w-full sm:w-auto bg-orange-500 text-white px-12 py-6 rounded-3xl font-black text-xl flex items-center justify-center gap-3 hover:bg-orange-600 transition-all shadow-[0_20px_50px_rgba(249,115,22,0.3)] hover:-translate-y-1 active:translate-y-0"
            >
              Começar Agora <ArrowRight className="w-6 h-6" />
            </button>
            <button className="w-full sm:w-auto px-12 py-6 rounded-3xl font-black text-xl border border-white/10 hover:bg-white/5 transition-all">
              Ver Demo
            </button>
          </motion.div>
        </div>

        {/* Dynamic Showcase (Simulated) */}
        <motion.div 
          initial={{ opacity: 0, y: 100 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2 }}
          viewport={{ once: true }}
          className="mt-40 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {[
            { label: "Otimizações Diárias", val: "2.4k+" },
            { label: "Taxa de Sucesso", val: "94%" },
            { label: "Países Alcançados", val: "18" },
            { label: "Empresas Parceiras", val: "150+" }
          ].map((s, i) => (
            <div key={i} className="glass p-10 rounded-[3rem] text-center group hover:bg-white/[0.06] transition-colors">
              <p className="text-5xl font-display font-black mb-2 text-white">{s.val}</p>
              <p className="text-xs font-black uppercase tracking-widest text-white/30">{s.label}</p>
            </div>
          ))}
        </motion.div>

        {/* Pricing Section */}
        <div className="mt-40 max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-display font-black uppercase italic tracking-tighter mb-4">Planos Simples</h2>
            <p className="text-slate-500 font-medium">Escolha a evolução que melhor se adapta à sua ambição.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="glass p-12 rounded-[3.5rem] border-white/5 flex flex-col">
              <h3 className="text-xl font-black uppercase tracking-widest mb-2">Padrão</h3>
              <p className="text-5xl font-display font-black mb-8 italic">Grátis</p>
              <ul className="space-y-4 mb-12 flex-1 text-slate-400 font-medium">
                <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-orange-500" /> Links Ilimitados</li>
                <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-orange-500" /> Temas Básicos</li>
                <li className="flex items-center gap-3"><X className="w-5 h-5 text-white/10" /> Otimização IA de Currículo</li>
                <li className="flex items-center gap-3"><X className="w-5 h-5 text-white/10" /> Analytics Avançado</li>
              </ul>
              <button 
                onClick={signIn}
                className="w-full py-5 rounded-2xl border border-white/10 font-black uppercase tracking-widest text-xs hover:bg-white/5 transition-all"
              >
                Começar Grátis
              </button>
            </div>

            <div className="bg-orange-500 p-12 rounded-[3.5rem] flex flex-col text-white shadow-[0_30px_100px_rgba(249,115,22,0.3)] relative overflow-hidden group">
              <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/20 rounded-full blur-3xl group-hover:scale-150 transition-all duration-1000" />
              <div className="relative z-10">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-xl font-black uppercase tracking-widest text-orange-100">Pro Elite</h3>
                  <span className="bg-white/20 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">Vitalício</span>
                </div>
                <p className="text-5xl font-display font-black mb-1 italic">500 MT</p>
                <p className="text-orange-100 text-xs font-bold mb-8">Pagamento Único. Sem mensalidades.</p>
                <ul className="space-y-4 mb-12 flex-1 font-medium">
                  <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-orange-200" /> Otimização IA Master</li>
                  <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-orange-200" /> Download PDF Premium</li>
                  <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-orange-200" /> Temas de Luxo</li>
                  <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-orange-200" /> Suporte Prioritário</li>
                </ul>
                <button 
                  onClick={signIn}
                  className="w-full bg-white text-black py-5 rounded-2xl font-black uppercase tracking-widest text-xs hover:scale-105 transition-all shadow-2xl"
                >
                  Adquirir Agora
                </button>
                <div className="mt-6 flex items-center justify-center gap-4 opacity-70">
                   <div className="flex items-center gap-1 text-[9px] font-black uppercase tracking-tighter">
                     <div className="w-4 h-4 bg-red-600 rounded-sm flex items-center justify-center italic text-[8px] text-white">M</div> M-Pesa
                   </div>
                   <div className="flex items-center gap-1 text-[9px] font-black uppercase tracking-tighter">
                     <div className="w-4 h-4 bg-orange-600 rounded-sm flex items-center justify-center italic text-[8px] text-white">e</div> e-Mola
                   </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <div className="mt-40 grid grid-cols-1 lg:grid-cols-3 gap-8">
          {[
            { icon: Layout, title: "Arquitetura Visual Premium", desc: "Design minimalista e profissional inspirado no modernismo suíço. Cada detalhe importa." },
            { icon: Sparkles, title: "Otimização ATS Master", desc: "Nossa IA reescreve seu currículo para ser aprovado pelos principais sistemas de recrutamento do mundo." },
            { icon: BarChart3, title: "Analytics de Carreira", desc: "Monitore quem visita seu perfil e quais links convertem mais para sua rede profissional." }
          ].map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="glass p-10 rounded-[3rem] hover:border-orange-500/50 transition-all group flex flex-col items-center text-center"
            >
              <div className="w-16 h-16 bg-white/5 rounded-3xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform shadow-inner">
                <f.icon className="w-8 h-8 text-orange-500" />
              </div>
              <h3 className="text-2xl font-display font-black mb-4 uppercase italic tracking-tighter">{f.title}</h3>
              <p className="text-slate-400 leading-relaxed font-medium">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </main>

      <footer className="border-t border-white/5 py-20 px-8 bg-black/40 backdrop-blur-3xl">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-12 text-center md:text-left">
            <div className="flex flex-col items-center md:items-start gap-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-orange-500 rounded-xl flex items-center justify-center">
                  <Link2 className="w-5 h-5" />
                </div>
                <span className="font-display font-black uppercase tracking-widest text-lg">AplyPro</span>
              </div>
              <p className="text-sm text-slate-500 max-w-xs font-medium">Liderando a revolução digital na carreira de profissionais de elite.</p>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-12 md:gap-24">
              <div className="space-y-4">
                <p className="text-xs font-black uppercase tracking-widest text-white">Produto</p>
                <div className="flex flex-col gap-3 text-sm text-slate-500 font-medium">
                  <a href="#" className="hover:text-white transition-colors">Editor</a>
                  <a href="#" className="hover:text-white transition-colors">IA CV</a>
                  <a href="#" className="hover:text-white transition-colors">Temas</a>
                </div>
              </div>
              <div className="space-y-4">
                <p className="text-xs font-black uppercase tracking-widest text-white">Empresa</p>
                <div className="flex flex-col gap-3 text-sm text-slate-500 font-medium">
                  <a href="#" className="hover:text-white transition-colors">Sobre</a>
                  <a href="#" className="hover:text-white transition-colors">Contatos</a>
                  <a href="#" className="hover:text-white transition-colors">Blog</a>
                </div>
              </div>
            </div>
          </div>
          
          <div className="mt-20 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] uppercase font-black tracking-[0.3em] text-slate-600">
            <p>Developed by José Francisco Tembe &copy; 2026</p>
            <div className="flex gap-10">
              <a href="#" className="hover:text-orange-500">Security</a>
              <a href="#" className="hover:text-orange-500">Privacy Policy</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
