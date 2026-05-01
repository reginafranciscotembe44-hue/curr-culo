import { Theme } from './types';

export const THEMES: Theme[] = [
  {
    id: 'executive-dark',
    name: 'Executivo Deep',
    bg: 'bg-slate-950',
    text: 'text-slate-100',
    cardBg: 'bg-white/5 backdrop-blur-xl border border-white/10 shadow-2xl',
    cardText: 'text-slate-200',
    accent: 'text-orange-500 border-orange-500',
    font: 'font-sans'
  },
  {
    id: 'swiss-modern',
    name: 'Suíço Moderno',
    bg: 'bg-[#F8F9FA]',
    text: 'text-slate-900',
    cardBg: 'bg-white border border-slate-200 shadow-sm',
    cardText: 'text-slate-800',
    accent: 'text-slate-900 border-slate-900',
    font: 'font-display'
  },
  {
    id: 'minimal-graphite',
    name: 'Grafite Mínimo',
    bg: 'bg-[#121212]',
    text: 'text-gray-300',
    cardBg: 'bg-[#1e1e1e] border border-white/5',
    cardText: 'text-gray-200',
    accent: 'text-sky-500 border-sky-500',
    font: 'font-mono'
  }
];

export const SOCIAL_PLATFORMS = [
  { id: 'instagram', icon: 'Instagram', label: 'Instagram' },
  { id: 'twitter', icon: 'Twitter', label: 'Twitter' },
  { id: 'youtube', icon: 'Youtube', label: 'YouTube' },
  { id: 'github', icon: 'Github', label: 'GitHub' },
  { id: 'linkedin', icon: 'Linkedin', label: 'LinkedIn' },
  { id: 'tiktok', icon: 'Music2', label: 'TikTok' }
];
