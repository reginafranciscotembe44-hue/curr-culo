import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { motion } from 'motion/react';
import { Link2, Check, AlertCircle } from 'lucide-react';

export default function SetupProfile() {
  const { user } = useAuth();
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setError('');
    setLoading(true);

    const cleanUsername = username.toLowerCase().trim().replace(/[^a-z0-9_]/g, '');

    if (cleanUsername.length < 3) {
      setError('Username too short (min 3 chars)');
      setLoading(false);
      return;
    }

    try {
      // Check if username taken
      const usernameDoc = await getDoc(doc(db, 'usernames', cleanUsername));
      if (usernameDoc.exists()) {
        setError('Username already taken. Try another!');
        setLoading(false);
        return;
      }

      // Create profile and claim username (batch would be better, but simple set for now)
      await setDoc(doc(db, 'usernames', cleanUsername), { uid: user.uid });
      await setDoc(doc(db, 'users', user.uid), {
        userId: user.uid,
        username: cleanUsername,
        displayName: user.displayName || cleanUsername,
        avatarUrl: user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${cleanUsername}`,
        bio: 'Welcome to my bio page!',
        themeId: 'dark-luxury',
        socialLinks: {},
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      navigate('/dashboard');
    } catch (err: any) {
      console.error(err);
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full"
      >
        <div className="flex items-center gap-2 justify-center mb-10">
          <Link2 className="text-orange-500 w-8 h-8" />
          <span className="text-2xl font-black uppercase italic tracking-tighter">Garanta seu Futuro</span>
        </div>

        <div className="bg-white/5 border border-white/10 p-8 rounded-[2rem] backdrop-blur-xl">
          <h1 className="text-2xl font-bold mb-2">Escolha seu nome de usuário</h1>
          <p className="text-white/50 mb-8 text-sm">Este será o seu URL único no AplyPro.</p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 font-bold">aply.pro/</span>
              <input 
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="usuario"
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-[5.5rem] pr-4 focus:outline-none focus:border-orange-500 transition-colors uppercase font-bold tracking-wider"
                required
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 text-red-400 bg-red-400/10 p-4 rounded-xl text-sm animate-shake">
                <AlertCircle className="w-4 h-4" />
                <span>{error}</span>
              </div>
            )}

            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-orange-500 text-white py-4 rounded-2xl font-bold hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Reivindicar Nome de Usuário'}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
