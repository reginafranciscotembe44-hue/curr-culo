import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { db } from '../lib/firebase';
import { 
  collection, 
  query, 
  onSnapshot, 
  doc, 
  getDoc,
  orderBy,
  where,
  updateDoc,
  increment
} from 'firebase/firestore';
import { motion } from 'motion/react';
import { Link2, Instagram, Twitter, Youtube, Github, Linkedin, ExternalLink, Download, FileText } from 'lucide-react';
import { UserProfile, LinkItem, Theme } from '../types';
import { THEMES } from '../constants';
import { jsPDF } from 'jspdf';

const ICON_MAP: Record<string, any> = {
  Instagram,
  Twitter,
  Youtube,
  Github,
  Linkedin
};

export default function ProfilePage() {
  const { username } = useParams();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!username) return;

    const fetchProfile = async () => {
      try {
        setLoading(true);
        // Find UID from username
        const usernameDoc = await getDoc(doc(db, 'usernames', username.toLowerCase()));
        
        if (!usernameDoc.exists()) {
          setError(true);
          setLoading(false);
          return;
        }

        const uid = usernameDoc.data().uid;
        
        // Listen to profile
        const unsubProfile = onSnapshot(doc(db, 'users', uid), (snap) => {
          if (snap.exists()) {
            setProfile({ id: snap.id, ...snap.data() } as any);
          }
        });

        // Listen to links
        const q = query(
          collection(db, 'users', uid, 'collections', 'default', 'links'),
          where('isActive', '==', true),
          orderBy('order', 'asc')
        );

        const unsubLinks = onSnapshot(q, (snap) => {
          setLinks(snap.docs.map(d => ({ id: d.id, ...d.data() } as any)));
          setLoading(false);
        });

        return () => {
          unsubProfile();
          unsubLinks();
        };
      } catch (err) {
        console.error(err);
        setError(true);
        setLoading(false);
      }
    };

    fetchProfile();
  }, [username]);

  const handleLinkClick = async (link: LinkItem) => {
    if (!profile) return;
    try {
      await updateDoc(doc(db, 'users', profile.userId, 'collections', 'default', 'links', link.id), {
        clickCount: increment(1)
      });
      window.open(link.url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      console.error(err);
      // Fallback if update fails
      window.open(link.url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleDownloadPDF = () => {
    if (!profile?.cvImproved) return;
    const doc = new jsPDF();
    
    const margin = 20;
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const content = profile.cvImproved;
    
    doc.setFont("helvetica", "bold");
    doc.setFontSize(24);
    doc.setTextColor(33, 33, 33);
    doc.text(profile.displayName || "Currículo Profissional", margin, 25);
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100, 100, 100);
    doc.text(`${profile.username} | ${profile.bio || 'Profissional'}`, margin, 32);
    
    doc.setDrawColor(230, 230, 230);
    doc.line(margin, 38, pageWidth - margin, 38);
    
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(60, 60, 60);
    
    const splitText = doc.splitTextToSize(content, pageWidth - margin * 2);
    let cursorY = 48;
    const lineHeight = 7;

    splitText.forEach((line: string) => {
      if (cursorY + lineHeight > pageHeight - margin) {
        doc.addPage();
        cursorY = margin;
      }
      doc.text(line, margin, cursorY);
      cursorY += lineHeight;
    });
    
    doc.setFontSize(8);
    doc.setTextColor(180, 180, 180);
    doc.text("Gerado por AplyPro - CV Otimizado via Inteligência Artificial", margin, pageHeight - 10);
    
    doc.save(`${profile.username}_Curriculo_Elite.pdf`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-t-orange-500 border-white/10 rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 text-center">
        <Link2 className="w-16 h-16 text-orange-500 mb-6" />
        <h1 className="text-3xl font-bold mb-2">Usuário não encontrado</h1>
        <p className="text-white/40 mb-8">A página que você está procurando não existe.</p>
        <a href="/" className="bg-white text-black px-6 py-3 rounded-xl font-bold">Voltar ao Início</a>
      </div>
    );
  }

  const theme = THEMES.find(t => t.id === profile.themeId) || THEMES[0];

  return (
    <div className={`min-h-screen ${theme.bg} ${theme.text} ${theme.font} transition-colors duration-700 font-sans`}>
      <div className="max-w-xl mx-auto px-6 py-20 text-center">
        {/* Profile Header */}
        <motion.div
           initial={{ opacity: 0, y: 30 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 0.8 }}
        >
          <img 
            src={profile.avatarUrl} 
            alt={profile.displayName} 
            className="w-24 h-24 sm:w-32 sm:32 rounded-full mx-auto mb-6 border-4 border-white/10 shadow-2xl"
            referrerPolicy="no-referrer"
          />
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight mb-2 uppercase">
            {profile.displayName}
          </h1>
          <p className="text-lg opacity-60 mb-8 max-w-sm mx-auto leading-relaxed">
            {profile.bio}
          </p>

          {/* Social Links */}
          <div className="flex justify-center gap-6 mb-12">
            {Object.entries(profile.socialLinks || {}).map(([platform, url]) => {
              const Icon = ICON_MAP[platform.charAt(0).toUpperCase() + platform.slice(1)];
              return (
                <a 
                  key={platform} 
                  href={url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="opacity-50 hover:opacity-100 hover:text-orange-500 transition-all active:scale-90"
                >
                  {Icon ? <Icon className="w-6 h-6" /> : <Link2 className="w-6 h-6" />}
                </a>
              );
            })}
          </div>
        </motion.div>

        {/* Links List */}
        <div className="space-y-4">
          {links.map((link, i) => (
            <motion.button
              key={link.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 * i }}
              onClick={() => handleLinkClick(link)}
              className={`w-full p-4 sm:p-5 rounded-2xl flex items-center justify-between group transition-all active:scale-95 ${theme.cardBg} ${theme.cardText} hover:scale-[1.02]`}
            >
              <div className="flex items-center gap-4">
                {link.thumbnailUrl ? (
                  <img src={link.thumbnailUrl} className="w-10 h-10 rounded-lg object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-500">
                    <Link2 className="w-5 h-5" />
                  </div>
                )}
                <span className="font-bold text-base sm:text-lg">{link.title}</span>
              </div>
              <ExternalLink className="w-5 h-5 opacity-0 group-hover:opacity-40 transition-opacity" />
            </motion.button>
          ))}
        </div>

        {/* Improved CV Section */}
        {profile.cvImproved && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`mt-12 text-left p-8 rounded-[2.5rem] border border-white/10 ${theme.cardBg} ${theme.cardText} relative overflow-hidden`}
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 blur-3xl rounded-full" />
            
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/20">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-xl font-black uppercase tracking-tight italic">Currículo Otimizado</h2>
              </div>
              <button
                onClick={handleDownloadPDF}
                className="flex items-center gap-2 bg-orange-500 text-white px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-orange-600 transition-all shadow-lg shadow-orange-500/20"
              >
                <Download className="w-4 h-4" /> Baixar PDF
              </button>
            </div>

            {profile.cvScoreAfter && (
              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="bg-white/5 border border-white/10 p-4 rounded-2xl">
                  <p className="text-[10px] uppercase opacity-40 font-bold mb-1">Qualidade Profissional</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-black text-orange-500">{profile.cvScoreAfter}%</span>
                    <span className="text-[10px] text-green-500 font-bold">+{profile.cvScoreAfter - (profile.cvScoreBefore || 0)}% Melhorado</span>
                  </div>
                </div>
                <div className="bg-white/5 border border-white/10 p-4 rounded-2xl">
                  <p className="text-[10px] uppercase opacity-40 font-bold mb-1">Chance de Seleção</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-black text-blue-500">{profile.cvProbabilityAfter}%</span>
                    <span className="text-[10px] text-green-500 font-bold">+{profile.cvProbabilityAfter - (profile.cvProbabilityBefore || 0)}% Aumento</span>
                  </div>
                </div>
              </div>
            )}

            <div className="text-sm opacity-90 whitespace-pre-wrap leading-relaxed font-medium bg-white/5 p-6 rounded-2xl shadow-inner border border-white/5">
              {profile.cvImproved}
            </div>
          </motion.div>
        )}

        {/* Footer Brand */}
        <motion.div 
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           transition={{ delay: 1 }}
           className="mt-20 opacity-30 flex flex-col items-center justify-center gap-1 grayscale hover:grayscale-0 transition-all cursor-pointer group"
           onClick={() => window.location.href = '/'}
        >
          <div className="flex items-center gap-2">
            <Link2 className="w-5 h-5 group-hover:text-orange-500 transition-colors" />
            <span className="font-black text-sm uppercase italic tracking-widest">AplyPro</span>
          </div>
          <p className="text-[8px] uppercase tracking-[0.3em] font-medium">By José Francisco Tembe</p>
        </motion.div>
      </div>
    </div>
  );
}
