import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { 
  collection, 
  query, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  orderBy, 
  serverTimestamp,
  increment
} from 'firebase/firestore';
import { motion, Reorder } from 'motion/react';
import { 
  Plus, 
  Settings, 
  Trash2, 
  GripVertical, 
  Save, 
  ArrowLeft, 
  Link as LinkIcon,
  Palette,
  Layout as LayoutIcon,
  Globe,
  FileText,
  Sparkles as SparklesIcon,
  Upload,
  Image as ImageIcon,
  CheckCircle2,
  Download,
  Zap
} from 'lucide-react';
import { LinkItem, Theme } from '../types';
import { THEMES } from '../constants';
import { GoogleGenAI } from "@google/genai";
import { jsPDF } from 'jspdf';
import CheckoutModal from '../components/CheckoutModal';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export default function ProfileEditor() {
  const { user, profile } = useAuth();
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [newLink, setNewLink] = useState({ title: '', url: '' });
  const [loading, setLoading] = useState(false);
  const [cvLoading, setCvLoading] = useState(false);
  const [fileLoading, setFileLoading] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [cvText, setCvText] = useState(profile?.cvText || '');
  const [cvDesign, setCvDesign] = useState<'standard' | 'modern' | 'minimal'>(profile?.cvDesign || 'standard');
  const [cvCompanyType, setCvCompanyType] = useState<'private' | 'public' | 'startup'>(profile?.cvCompanyType || 'private');
  const [cvTargetRole, setCvTargetRole] = useState(profile?.cvTargetRole || '');
  const [activeTab, setActiveTab] = useState<'links' | 'appearance' | 'cv' | 'settings'>('links');
  const [uploadedDoc, setUploadedDoc] = useState<{ data: string; mimeType: string } | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;

    // For simplicity, we'll put all links in a single default collection for now
    const q = query(
      collection(db, 'users', user.uid, 'collections', 'default', 'links'),
      orderBy('order', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as LinkItem));
      setLinks(items);
    });

    return () => unsubscribe();
  }, [user]);

  const handleAddLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newLink.title || !newLink.url) return;

    setLoading(true);
    try {
      await addDoc(collection(db, 'users', user.uid, 'collections', 'default', 'links'), {
        ownerId: user.uid,
        collectionId: 'default',
        title: newLink.title,
        url: newLink.url.startsWith('http') ? newLink.url : `https://${newLink.url}`,
        order: links.length,
        isActive: true,
        clickCount: 0,
        createdAt: serverTimestamp()
      });
      setNewLink({ title: '', url: '' });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateTheme = async (themeId: string) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), { 
        themeId,
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      console.error(err);
    }
  };

  const toggleLinkStatus = async (link: LinkItem) => {
    if (!user) return;
    await updateDoc(doc(db, 'users', user.uid, 'collections', 'default', 'links', link.id), {
      isActive: !link.isActive
    });
  };

  const deleteLink = async (id: string) => {
    if (!user) return;
    if (confirm('Are you sure you want to delete this link?')) {
      await deleteDoc(doc(db, 'users', user.uid, 'collections', 'default', 'links', id));
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setFileLoading(true);
    try {
      const reader = new FileReader();
      reader.onload = () => {
        setUploadedDoc({
          data: (reader.result as string).split(',')[1],
          mimeType: file.type
        });
        alert(`Arquivo ${file.name} carregado com sucesso! Clique em "Melhorar com IA" para processar.`);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error(err);
      alert('Erro ao carregar arquivo.');
    } finally {
      setFileLoading(false);
    }
  };

  const handleImproveCV = async () => {
    if (!user || (!cvText && !uploadedDoc)) return;
    
    if (!profile?.isPro) {
      setIsCheckoutOpen(true);
      return;
    }

    setCvLoading(true);
    try {
      const prompt = `Você é um Tech Recruiter Senior e Especialista em Career Coaching. 
      Sua tarefa é transformar o currículo abaixo em um currículo de ELITE, otimizado para sistemas de rastreamento de candidatos (ATS) e para leitura humana de alto nível.
      
      CONTEXTO DA VAGA:
      - Tipo de Empresa: ${cvCompanyType === 'public' ? 'Setor Público / Concurso' : cvCompanyType === 'startup' ? 'Startup / Tech / Inovação' : 'Empresa Privada / Corporativa'}
      - Cargo Alvo: ${cvTargetRole || 'Geral (Compatível com experiência)'}

      Diretrizes:
      1. Use uma linguagem executiva, forte e orientada a resultados (use verbos de ação). 
      ${cvCompanyType === 'public' ? '2. Para o setor público, foque em formalidade, conformidade e descrições detalhadas de responsabilidades.' : cvCompanyType === 'startup' ? '2. Para startups, destaque agilidade, impacto direto, versatilidade e conquistas de crescimento.' : '2. Estruture o conteúdo de forma lógica (Resumo Profissional, Experiência, Educação, Habilidades).'}
      3. Se houver conquistas, quantifique-as se possível.
      4. O tom deve ser profissional, inspirador e confiante.

      Analise o ${uploadedDoc ? 'currículo no arquivo anexado' : 'seguinte texto de currículo'} e:
      1. Melhore a redação para torná-la impecável considerando o cargo alvo: ${cvTargetRole}.
      2. Forneça um feedback estruturado e construtivo.
      3. Classifique o currículo ORIGINAL (de 0 a 100).
      4. Estime a probabilidade do currículo ORIGINAL ser contactado (de 0 a 100).
      5. Classifique sua versão MELHORADA (de 0 a 100).
      6. Estime a probabilidade da sua versão MELHORADA ser contactada (de 0 a 100).

      Responda EXCLUSIVAMENTE em formato JSON com as seguintes chaves:
      - "improvedText": o texto do currículo melhorado.
      - "feedback": seu feedback profissional.
      - "scoreBefore": pontuação do original (número).
      - "probBefore": probabilidade de contato do original (número).
      - "scoreAfter": pontuação do melhorado (número).
      - "probAfter": probabilidade de contato do melhorado (número).

      ${cvText ? `Texto base: ${cvText}` : ''}`;

      const parts: any[] = [{ text: prompt }];
      
      if (uploadedDoc) {
        parts.push({
          inlineData: {
            mimeType: uploadedDoc.mimeType,
            data: uploadedDoc.data
          }
        });
      }

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: { parts: parts }
      });
      
      const text = response.text || "";
      
      // Extract JSON (sometimes Gemini wraps in code blocks)
      const jsonStr = text.replace(/```json|```/g, "").trim();
      const data = JSON.parse(jsonStr);

      await updateDoc(doc(db, 'users', user.uid), {
        cvText: cvText || "Documento enviado via upload",
        cvImproved: data.improvedText,
        cvFeedback: data.feedback,
        cvScoreBefore: data.scoreBefore,
        cvProbabilityBefore: data.probBefore,
        cvScoreAfter: data.scoreAfter,
        cvProbabilityAfter: data.probAfter,
        cvCompanyType,
        cvTargetRole,
        updatedAt: serverTimestamp()
      });
      alert('Currículo melhorado com sucesso!');
    } catch (err) {
      console.error(err);
      alert('Erro ao processar currículo com IA. Tente novamente em instantes.');
    } finally {
      setCvLoading(false);
    }
  };

  const handleSaveCV = async () => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        cvText: cvText,
        updatedAt: serverTimestamp()
      });
      alert('Currículo salvo!');
    } catch (err) {
      console.error(err);
    }
  };

  const handleDownloadPDF = () => {
    if (!profile?.cvImproved) return;
    const doc = new jsPDF();
    const margin = 20;
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const content = profile.cvImproved;
    
    // Theme Colors based on design
    const colors = {
      standard: { primary: [33, 33, 33], accent: [249, 115, 22], text: [60, 60, 60] },
      modern: { primary: [15, 23, 42], accent: [59, 130, 246], text: [30, 41, 59] },
      minimal: { primary: [0, 0, 0], accent: [150, 150, 150], text: [80, 80, 80] }
    }[cvDesign];

    // Background for Modern
    if (cvDesign === 'modern') {
      doc.setFillColor(248, 250, 252);
      doc.rect(0, 0, pageWidth, pageHeight, 'F');
      doc.setFillColor(colors.primary[0], colors.primary[1], colors.primary[2]);
      doc.rect(0, 0, 5, pageHeight, 'F');
    }

    // Header section
    doc.setFont("helvetica", "bold");
    doc.setFontSize(cvDesign === 'minimal' ? 20 : 26);
    doc.setTextColor(colors.primary[0], colors.primary[1], colors.primary[2]);
    
    const title = profile.displayName || "Currículo Profissional";
    if (cvDesign === 'minimal') {
      doc.text(title.toUpperCase(), margin, 35);
    } else {
      doc.text(title, margin, 30);
    }
    
    // Bio/Subtitle
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(colors.accent[0], colors.accent[1], colors.accent[2]);
    doc.text(`${profile.username} | ${profile.bio || 'Profissional'}`, margin, cvDesign === 'minimal' ? 42 : 38);
    
    // Decorative line
    doc.setDrawColor(colors.accent[0], colors.accent[1], colors.accent[2]);
    doc.setLineWidth(cvDesign === 'modern' ? 1 : 0.2);
    doc.line(margin, cvDesign === 'minimal' ? 48 : 45, pageWidth - margin, cvDesign === 'minimal' ? 48 : 45);
    
    // Content body
    doc.setFontSize(10.5);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(colors.text[0], colors.text[1], colors.text[2]);
    
    const splitText = doc.splitTextToSize(content, pageWidth - margin * 2);
    let cursorY = cvDesign === 'minimal' ? 60 : 55;
    const lineHeight = 6.5;

    splitText.forEach((line: string) => {
      // Check for section headers (optional heuristic)
      if (line.match(/^[A-Z\s]+$/) && line.length > 3) {
        cursorY += 4;
        doc.setFont("helvetica", "bold");
        doc.setTextColor(colors.primary[0], colors.primary[1], colors.primary[2]);
      } else {
        doc.setFont("helvetica", "normal");
        doc.setTextColor(colors.text[0], colors.text[1], colors.text[2]);
      }

      if (cursorY + lineHeight > pageHeight - margin) {
        doc.addPage();
        // Redraw side bar for modern
        if (cvDesign === 'modern') {
          doc.setFillColor(colors.primary[0], colors.primary[1], colors.primary[2]);
          doc.rect(0, 0, 5, pageHeight, 'F');
        }
        cursorY = margin;
      }
      doc.text(line, margin, cursorY);
      cursorY += lineHeight;
    });
    
    // Footer
    doc.setFontSize(8);
    doc.setTextColor(180, 180, 180);
    doc.text("AplyPro AI Optimized CV", pageWidth / 2, pageHeight - 10, { align: 'center' });
    
    doc.save(`${profile.username}_Curriculo_${cvDesign.toUpperCase()}.pdf`);
  };

  const handleUpdateDesign = async (design: 'standard' | 'modern' | 'minimal') => {
    setCvDesign(design);
    if (!user) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        cvDesign: design,
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      console.error(err);
    }
  };

  if (!profile) return null;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      <CheckoutModal 
        isOpen={isCheckoutOpen} 
        onClose={() => setIsCheckoutOpen(false)} 
        onSuccess={() => {}} 
      />
      {/* Editor Header */}
      <nav className="border-b border-white/5 bg-slate-900/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 h-24 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/dashboard')} className="p-2 hover:bg-white/5 rounded-lg transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="font-bold text-lg">Editor</h1>
          </div>

          <div className="flex items-center gap-4 bg-white/5 p-1 rounded-xl">
            {(['links', 'appearance', 'cv', 'settings'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                  activeTab === tab ? 'bg-orange-500 text-white' : 'text-white/40 hover:text-white'
                }`}
              >
                {tab === 'links' ? 'Links' : tab === 'appearance' ? 'Aparência' : tab === 'cv' ? 'Currículo' : 'Configurações'}
              </button>
            ))}
          </div>

          <button 
            onClick={() => navigate(`/${profile.username}`)}
            className="flex items-center gap-2 text-sm text-white/50 hover:text-orange-500 transition-colors font-bold"
          >
            <Globe className="w-4 h-4" />
            <span className="hidden sm:inline">Visualizar</span>
          </button>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-12 flex flex-col lg:flex-row gap-12">
        {/* Left Column: Form */}
        <div className="flex-1 space-y-10">
          {activeTab === 'links' && (
            <section className="space-y-8">
              <div className="bg-white/[0.03] border border-white/10 p-8 rounded-[2.5rem]">
                <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <Plus className="w-5 h-5 text-orange-500" /> Adicionar Novo Link
                </h2>
                <form onSubmit={handleAddLink} className="space-y-4">
                  <input
                    type="text"
                    placeholder="Título do Link (ex: Meu Instagram)"
                    value={newLink.title}
                    onChange={(e) => setNewLink({ ...newLink, title: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:border-orange-500 transition-all font-medium"
                  />
                  <input
                    type="text"
                    placeholder="URL (ex: instagram.com/usuario)"
                    value={newLink.url}
                    onChange={(e) => setNewLink({ ...newLink, url: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:border-orange-500 transition-all font-medium"
                  />
                  <button
                    disabled={loading || !newLink.title || !newLink.url}
                    className="w-full bg-orange-500 text-white py-4 rounded-2xl font-bold hover:bg-orange-600 transition-all disabled:opacity-50"
                  >
                    Adicionar Link
                  </button>
                </form>
              </div>

              <div className="space-y-4">
                {links.map((link) => (
                  <motion.div
                    key={link.id}
                    layout
                    className={`bg-white/[0.02] border border-white/5 p-6 rounded-3xl flex items-center gap-4 group hover:border-white/20 transition-all ${!link.isActive ? 'opacity-50' : ''}`}
                  >
                    <div className="cursor-grab text-white/20 active:cursor-grabbing">
                      <GripVertical className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <p className="font-bold">{link.title}</p>
                      <p className="text-sm text-white/30 truncate max-w-[200px]">{link.url}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => toggleLinkStatus(link)}
                        className={`w-10 h-6 rounded-full relative transition-colors ${link.isActive ? 'bg-orange-500' : 'bg-white/10'}`}
                      >
                        <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${link.isActive ? 'right-1' : 'left-1'}`} />
                      </button>
                      <button 
                        onClick={() => deleteLink(link.id)}
                        className="p-2 text-white/20 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </section>
          )}

          {activeTab === 'appearance' && (
            <section className="space-y-8">
              <div className="bg-white/[0.03] border border-white/10 p-8 rounded-[2.5rem]">
                <h2 className="text-xl font-bold mb-8 flex items-center gap-2">
                  <Palette className="w-5 h-5 text-orange-500" /> Escolha um Tema
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  {THEMES.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => handleUpdateTheme(t.id)}
                      className={`p-4 rounded-2xl border-2 transition-all text-left relative overflow-hidden group ${
                        profile.themeId === t.id ? 'border-orange-500 bg-orange-500/10' : 'border-white/5 bg-white/5 hover:border-white/20'
                      }`}
                    >
                      <div className={`w-full h-12 rounded-lg mb-3 ${t.bg} border border-white/10 flex items-center justify-center`}>
                         <div className={`w-1/2 h-2 rounded-full ${t.cardBg}`} />
                      </div>
                      <p className="font-bold text-sm">{t.name}</p>
                      {profile.themeId === t.id && (
                        <div className="absolute top-2 right-2 w-4 h-4 bg-orange-500 rounded-full flex items-center justify-center">
                          <Save className="w-2.5 h-2.5 text-white" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </section>
          )}

          {activeTab === 'cv' && (
            <section className="space-y-8">
              <div className="bg-white/[0.03] border border-white/10 p-8 rounded-[2.5rem]">
                <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-orange-500" /> Melhore o teu CV
                </h2>
                <p className="text-white/40 mb-6 text-sm">
                  Cole o texto do seu currículo atual abaixo para que a nossa IA possa otimizá-lo para garantir um futuro melhor.
                </p>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                  <label className="flex flex-col items-center justify-center border-2 border-dashed border-white/10 rounded-2xl p-6 cursor-pointer hover:border-orange-500/50 transition-all bg-white/5 group">
                    <Upload className="w-8 h-8 text-white/20 group-hover:text-orange-500 mb-2 transition-colors" />
                    <span className="text-sm font-bold">Upload PDF</span>
                    <input type="file" accept=".pdf" className="hidden" onChange={handleFileUpload} />
                    {fileLoading && <div className="mt-2 w-4 h-4 border-2 border-t-orange-500 border-white/10 rounded-full animate-spin" />}
                    {uploadedDoc?.mimeType === 'application/pdf' && <CheckCircle2 className="mt-2 w-5 h-5 text-green-500" />}
                  </label>
                  
                  <label className="flex flex-col items-center justify-center border-2 border-dashed border-white/10 rounded-2xl p-6 cursor-pointer hover:border-orange-500/50 transition-all bg-white/5 group">
                    <ImageIcon className="w-8 h-8 text-white/20 group-hover:text-orange-500 mb-2 transition-colors" />
                    <span className="text-sm font-bold">Upload Imagem</span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
                    {uploadedDoc?.mimeType.startsWith('image/') && <CheckCircle2 className="mt-2 w-5 h-5 text-green-500" />}
                  </label>
                </div>

                <textarea
                  value={cvText}
                  onChange={(e) => setCvText(e.target.value)}
                  placeholder="Ou cole seu currículo aqui..."
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 h-48 focus:outline-none focus:border-orange-500 transition-all font-medium mb-6 resize-none"
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  <div className="space-y-3">
                    <label className="text-sm font-bold text-white/50 block ml-2">Vaga de Emprego Alvo</label>
                    <input
                      type="text"
                      placeholder="Ex: Desenvolvedor Fullstack, Gerente..."
                      value={cvTargetRole}
                      onChange={(e) => setCvTargetRole(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:border-orange-500 transition-all font-medium"
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-sm font-bold text-white/50 block ml-2">Tipo de Empresa</label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['private', 'public', 'startup'] as const).map((type) => (
                        <button
                          key={type}
                          onClick={() => setCvCompanyType(type)}
                          className={`py-4 rounded-2xl text-[10px] font-black uppercase tracking-tighter transition-all border-2 ${
                            cvCompanyType === type ? 'border-orange-500 bg-orange-500/10 text-white' : 'border-white/5 bg-white/5 text-white/40 hover:border-white/20'
                          }`}
                        >
                          {type === 'private' ? 'Privada' : type === 'public' ? 'Pública' : 'Startup'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                  <button
                    onClick={handleSaveCV}
                    className="flex-1 bg-white/5 border border-white/10 text-white py-4 rounded-2xl font-bold hover:bg-white/10 transition-all"
                  >
                    Salvar Rascunho
                  </button>
                    <button
                      onClick={handleImproveCV}
                      disabled={cvLoading || (!cvText && !uploadedDoc)}
                      id="improve-cv-button"
                      className={`flex-1 ${!profile.isPro ? 'bg-white text-black' : 'bg-white text-black'} border border-white/20 py-4 rounded-2xl font-bold hover:bg-orange-500 hover:text-white hover:border-orange-500 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-xl shadow-orange-500/5 group`}
                    >
                      {cvLoading ? (
                        <div className="w-5 h-5 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          <SparklesIcon className="w-5 h-5 text-orange-500 group-hover:text-white transition-colors" /> 
                          {profile.isPro ? 'Melhorar com IA' : 'Melhorar com IA (PRO)'}
                        </>
                      )}
                    </button>
                </div>
              </div>

              {profile.cvText && profile.cvImproved && (
                <div className="space-y-6">
                  {/* Performance Comparison */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-red-500/5 border border-red-500/10 p-6 rounded-3xl">
                      <div className="flex justify-between items-center mb-4">
                        <span className="text-[10px] font-black uppercase text-red-500/60 tracking-widest">Original</span>
                        <div className="flex gap-4">
                          <div className="text-right">
                            <p className="text-[10px] uppercase text-white/40">Score</p>
                            <p className="text-lg font-black text-red-500">{profile.cvScoreBefore || 0}%</p>
                          </div>
                          <div className="text-right border-l border-white/10 pl-4">
                            <p className="text-[10px] uppercase text-white/40">Contato</p>
                            <p className="text-lg font-black text-red-500">{profile.cvProbabilityBefore || 0}%</p>
                          </div>
                        </div>
                      </div>
                      <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-red-500 transition-all duration-1000" 
                          style={{ width: `${profile.cvScoreBefore || 0}%` }} 
                        />
                      </div>
                    </div>

                    <div className="bg-green-500/5 border border-green-500/10 p-6 rounded-3xl">
                      <div className="flex justify-between items-center mb-4">
                        <span className="text-[10px] font-black uppercase text-green-500/60 tracking-widest">IA Otimizado</span>
                        <div className="flex gap-4">
                          <div className="text-right">
                            <p className="text-[10px] uppercase text-white/40">Score</p>
                            <p className="text-lg font-black text-green-500">{profile.cvScoreAfter || 0}%</p>
                          </div>
                          <div className="text-right border-l border-white/10 pl-4">
                            <p className="text-[10px] uppercase text-white/40">Contato</p>
                            <p className="text-lg font-black text-green-500">{profile.cvProbabilityAfter || 0}%</p>
                          </div>
                        </div>
                      </div>
                      <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-green-500 transition-all duration-1000" 
                          style={{ width: `${profile.cvScoreAfter || 0}%` }} 
                        />
                      </div>
                    </div>
                  </div>

                  <div className="bg-white/[0.03] border border-white/10 rounded-[2.5rem] overflow-hidden">
                  <div className="flex border-b border-white/10">
                    <div className="flex-1 p-4 text-center border-r border-white/10 bg-red-500/5">
                      <span className="text-xs font-black uppercase text-red-500 tracking-widest">Antes (Original)</span>
                    </div>
                    <div className="flex-1 p-4 text-center bg-green-500/5">
                      <span className="text-xs font-black uppercase text-green-500 tracking-widest">Depois (IA Otimizado)</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 h-[400px]">
                    <div className="p-6 overflow-y-auto text-xs text-white/40 italic whitespace-pre-wrap border-r border-white/10 scrollbar-hide">
                      {profile.cvText}
                    </div>
                    <div className="p-6 overflow-y-auto text-xs text-white/80 font-medium whitespace-pre-wrap scrollbar-hide bg-white/[0.02]">
                      {profile.cvImproved}
                    </div>
                  </div>
                </div>
              </div>
            )}

              {profile.cvImproved && (
                <div className="bg-white/[0.03] border border-white/10 p-8 rounded-[2.5rem]">
                   <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                    <LayoutIcon className="w-5 h-5 text-orange-500" /> Escolha o Design do PDF
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                    {(['standard', 'modern', 'minimal'] as const).map((d) => (
                      <button
                        key={d}
                        onClick={() => handleUpdateDesign(d)}
                        className={`p-6 rounded-2xl border-2 text-center transition-all ${
                          cvDesign === d ? 'border-orange-500 bg-orange-500/10' : 'border-white/5 bg-white/5 hover:border-white/20'
                        }`}
                      >
                        <div className={`w-12 h-16 mx-auto mb-3 rounded shadow-lg flex flex-col p-1 gap-1 ${
                          d === 'standard' ? 'bg-white' : d === 'modern' ? 'bg-slate-900' : 'bg-gray-100'
                        }`}>
                          <div className={`h-1 w-full rounded-full ${d === 'standard' ? 'bg-gray-200' : d === 'modern' ? 'bg-blue-500' : 'bg-black'}`} />
                          <div className={`h-0.5 w-1/2 rounded-full ${d === 'standard' ? 'bg-gray-100' : d === 'modern' ? 'bg-slate-700' : 'bg-gray-400'}`} />
                          <div className={`h-0.5 w-full rounded-full ${d === 'standard' ? 'bg-gray-100' : d === 'modern' ? 'bg-slate-700' : 'bg-gray-400'}`} />
                        </div>
                        <p className="text-xs font-bold uppercase tracking-tight">
                          {d === 'standard' ? 'Clássico' : d === 'modern' ? 'Moderno' : 'Mínimo'}
                        </p>
                      </button>
                    ))}
                  </div>

                  <div className="bg-gradient-to-br from-white/[0.05] to-transparent p-1 rounded-[2.6rem]">
                    <div className="bg-[#0a0a0a] border border-white/10 p-8 rounded-[2.5rem] relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 blur-3xl rounded-full" />
                      
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 relative z-10">
                        <h3 className="font-serif italic text-2xl tracking-tight text-white flex items-center gap-2 border-b-2 border-orange-500/20 pb-1">
                          <FileText className="w-6 h-6 text-orange-500 font-sans not-italic" /> Versão Otimizada
                        </h3>
                        <button
                          onClick={handleDownloadPDF}
                          className="flex items-center gap-2 bg-orange-500 text-white px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-orange-600 transition-all shadow-lg shadow-orange-500/20"
                        >
                          <Download className="w-4 h-4" /> Baixar PDF {cvDesign.toUpperCase()}
                        </button>
                      </div>
                      <div className="bg-black/40 p-8 rounded-2xl text-white/80 text-sm whitespace-pre-wrap leading-relaxed border border-white/5 font-medium shadow-inner relative z-10">
                        {profile.cvImproved}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </section>
          )}
        </div>

        {/* Right Column: Phone Preview */}
        <div className="hidden lg:block w-[320px] sticky top-32 h-fit">
          <div className="w-full aspect-[9/19] bg-[#1a1a1a] rounded-[3rem] border-[8px] border-black shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/3 h-6 bg-black rounded-b-2xl z-10" />
            
            {/* Minimal Preview Frame */}
            <div className={`w-full h-full overflow-y-auto scrollbar-hide p-6 text-center ${THEMES.find(t => t.id === profile.themeId)?.bg || 'bg-black'}`}>
               <img 
                src={profile.avatarUrl} 
                alt="Avatar" 
                className="w-20 h-20 rounded-full mx-auto mt-8 mb-4 border-4 border-white/10"
                referrerPolicy="no-referrer"
              />
               <h3 className={`font-bold text-lg ${THEMES.find(t => t.id === profile.themeId)?.text}`}>
                {profile.displayName}
              </h3>
              <p className={`text-xs opacity-50 mb-8 ${THEMES.find(t => t.id === profile.themeId)?.text}`}>
                {profile.bio}
              </p>

              <div className="space-y-3">
                {links.filter(l => l.isActive).map(link => (
                  <div 
                    key={link.id} 
                    className={`w-full py-3 rounded-xl text-sm font-bold shadow-sm ${THEMES.find(t => t.id === profile.themeId)?.cardBg} ${THEMES.find(t => t.id === profile.themeId)?.cardText}`}
                  >
                    {link.title}
                  </div>
                ))}
                {profile.cvImproved && (
                   <div className={`w-full py-3 rounded-xl text-[10px] font-black uppercase tracking-tighter opacity-80 border border-orange-500/30 ${THEMES.find(t => t.id === profile.themeId)?.cardBg} ${THEMES.find(t => t.id === profile.themeId)?.cardText}`}>
                    + Currículo Otimizado
                  </div>
                )}
              </div>
            </div>
          </div>
          <p className="text-center mt-4 text-white/30 text-xs font-bold uppercase tracking-widest">Prévia ao Vivo</p>
        </div>
      </main>
    </div>
  );
}
