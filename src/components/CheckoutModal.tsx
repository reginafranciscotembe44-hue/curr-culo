import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Smartphone, CreditCard, CheckCircle2, ShieldCheck, Zap } from 'lucide-react';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function CheckoutModal({ isOpen, onClose, onSuccess }: CheckoutModalProps) {
  const [method, setMethod] = useState<'mpesa' | 'emola' | null>(null);
  const [phone, setPhone] = useState('');
  const [step, setStep] = useState<'selection' | 'input' | 'processing' | 'success'>('selection');

  const handleNext = () => {
    if (method) setStep('input');
  };

  const handlePay = async () => {
    if (!phone) return;
    setStep('processing');

    // Simulating API call to M-Pesa/e-Mola gateway
    setTimeout(async () => {
      const user = auth.currentUser;
      if (user) {
        try {
          await updateDoc(doc(db, 'users', user.uid), {
            isPro: true,
            plan: 'pro',
            paymentMethod: method,
            paymentPhone: phone,
            updatedAt: serverTimestamp()
          });
          setStep('success');
          setTimeout(() => {
            onSuccess();
            onClose();
          }, 2000);
        } catch (err) {
          console.error(err);
          setStep('input');
        }
      }
    }, 3000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-md glass-card rounded-[3rem] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-8">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-display font-black uppercase italic tracking-tighter">AplyPro Premium</h2>
                <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <X className="w-5 h-5 text-slate-500" />
                </button>
              </div>

              {step === 'selection' && (
                <div className="space-y-6">
                  <div className="bg-orange-500/10 border border-orange-500/20 p-6 rounded-2xl">
                    <p className="text-orange-500 font-bold mb-2 flex items-center gap-2">
                       <Zap className="w-4 h-4" /> Plano Vitalício
                    </p>
                    <p className="text-3xl font-black">500 MT <span className="text-sm font-medium text-slate-500">/ Pago Único</span></p>
                  </div>

                  <div className="space-y-3">
                    <p className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Método de Pagamento</p>
                    <div className="grid grid-cols-1 gap-3">
                      <button
                        onClick={() => setMethod('mpesa')}
                        className={`p-4 rounded-2xl border-2 flex items-center justify-between transition-all ${
                          method === 'mpesa' ? 'border-red-500 bg-red-500/10' : 'border-white/5 bg-white/5'
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-[#E11D48] rounded-xl flex items-center justify-center font-black text-white italic">M</div>
                          <span className="font-bold">M-Pesa</span>
                        </div>
                        {method === 'mpesa' && <CheckCircle2 className="w-5 h-5 text-red-500" />}
                      </button>

                      <button
                        onClick={() => setMethod('emola')}
                        className={`p-4 rounded-2xl border-2 flex items-center justify-between transition-all ${
                          method === 'emola' ? 'border-orange-500 bg-orange-500/10' : 'border-white/5 bg-white/5'
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-[#F97316] rounded-xl flex items-center justify-center font-black text-white italic">e</div>
                          <span className="font-bold">e-Mola</span>
                        </div>
                        {method === 'emola' && <CheckCircle2 className="w-5 h-5 text-orange-500" />}
                      </button>
                    </div>
                  </div>

                  <button
                    disabled={!method}
                    onClick={handleNext}
                    className="w-full bg-white text-black py-5 rounded-2xl font-black text-lg hover:bg-orange-500 hover:text-white transition-all disabled:opacity-50"
                  >
                    Prosseguir
                  </button>
                </div>
              )}

              {step === 'input' && (
                <div className="space-y-6">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mx-auto mb-4">
                       <Smartphone className="w-8 h-8 text-orange-500" />
                    </div>
                    <p className="text-xl font-bold">Número {method === 'mpesa' ? 'M-Pesa' : 'e-Mola'}</p>
                    <p className="text-slate-500 text-sm">Insira o número de celular para processar</p>
                  </div>

                  <input
                    type="tel"
                    placeholder="84 / 85 / 82..."
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 py-5 px-6 rounded-2xl text-2xl font-black text-center focus:outline-none focus:border-orange-500 transition-all"
                  />

                  <div className="flex flex-col gap-3">
                    <button
                      onClick={handlePay}
                      className="w-full bg-orange-500 text-white py-5 rounded-2xl font-black text-lg hover:bg-orange-600 transition-all flex items-center justify-center gap-2"
                    >
                      Processar Pagamento <CreditCard className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setStep('selection')}
                      className="text-slate-500 font-bold text-sm hover:text-white transition-colors"
                    >
                      Alterar método
                    </button>
                  </div>

                  <div className="flex items-center justify-center gap-2 text-[10px] uppercase font-black tracking-widest text-slate-600">
                    <ShieldCheck className="w-3 h-3" /> Transação Segura por AplyPro Pay
                  </div>
                </div>
              )}

              {step === 'processing' && (
                <div className="py-12 text-center">
                   <div className="w-20 h-20 border-4 border-orange-500/20 border-t-orange-500 rounded-full animate-spin mx-auto mb-8" />
                   <p className="text-xl font-bold mb-2">Aguardando Confirmação</p>
                   <p className="text-slate-500 max-w-[200px] mx-auto text-sm">Por favor, confirme a solicitação no seu celular para autorizar os 500 MT.</p>
                </div>
              )}

              {step === 'success' && (
                <div className="py-12 text-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-green-500/40"
                  >
                    <CheckCircle2 className="w-10 h-10 text-white" />
                  </motion.div>
                  <p className="text-2xl font-black mb-2">Bem-vindo ao Elite!</p>
                  <p className="text-slate-500">Seu plano Premium foi ativado com sucesso.</p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
