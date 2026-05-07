import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { CreditCard, Smartphone, CheckCircle, ArrowLeft, ShieldCheck, Landmark, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../lib/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { toast } from 'react-hot-toast';

interface CheckoutProps {
  onBack: () => void;
  onComplete: () => void;
}

export const Checkout: React.FC<CheckoutProps> = ({ onBack, onComplete }) => {
  const { total, items, clearCart } = useCart();
  const { user } = useAuth();
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'mobile'>('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    // Simulate payment processing
    setTimeout(async () => {
      try {
        if (user) {
          await addDoc(collection(db, 'orders'), {
            userId: user.uid,
            items: items,
            total: total,
            status: 'pending',
            paymentMethod: paymentMethod,
            createdAt: new Date().toISOString()
          });
        }
        
        setIsProcessing(false);
        setIsSuccess(true);
        toast.success('Paiement réussi !');
        clearCart();
        
        setTimeout(() => {
          onComplete();
        }, 3000);
      } catch (error) {
        setIsProcessing(false);
        toast.error('Erreur lors du traitement de la commande');
      }
    }, 2000);
  };

  if (isSuccess) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center p-6 bg-white">
        <motion.div
           initial={{ scale: 0, opacity: 0 }}
           animate={{ scale: 1, opacity: 1 }}
           transition={{ type: "spring", stiffness: 260, damping: 20 }}
           className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6 text-green-600"
        >
          <CheckCircle className="w-10 h-10" />
        </motion.div>
        <h2 className="text-3xl font-serif italic mb-2">Excellente Nouvelle <span className="text-pink-500 font-bold not-italic">.</span></h2>
        <p className="text-gray-400 text-sm font-light mb-8 italic">Votre commande est en cours de préparation dans nos ateliers.</p>
        <Button onClick={onComplete} className="w-full bg-black text-white rounded-full h-14 text-xs font-bold uppercase tracking-widest">Retour à la boutique</Button>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col pt-4 bg-[#fcfcfc]">
      <div className="flex items-center gap-4 mb-10 px-6">
        <button onClick={onBack} className="p-2 hover:bg-white rounded-full transition-all border border-transparent hover:border-gray-100 shadow-sm">
           <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="font-serif text-2xl italic">Finaliser la Commande</h2>
          <p className="text-[8px] uppercase tracking-[0.3em] font-bold text-gray-300">Transaction Sécurisée</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-8 px-6 pb-8">
        <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm relative overflow-hidden group">
           <div className="absolute top-0 right-0 w-24 h-24 bg-pink-50 rounded-full blur-3xl -translate-y-12 translate-x-12 opacity-50" />
           <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-2 font-bold">Montant de l'investissement</p>
           <h3 className="text-5xl font-black text-gray-900 leading-none">
             ${total.toLocaleString('en-US', { minimumFractionDigits: 2 })}
           </h3>
           <div className="mt-4 flex items-center gap-2">
              <div className="h-[1px] w-8 bg-pink-200" />
              <span className="text-[8px] uppercase tracking-widest font-bold text-pink-400">TVA incluse & Livraison gratuite</span>
           </div>
        </div>

        <div className="space-y-4">
          <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Méthode de Règlement</p>
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setPaymentMethod('card')}
              className={`flex flex-col items-center gap-4 p-6 rounded-3xl border transition-all duration-500 overflow-hidden relative group ${
                paymentMethod === 'card' ? 'border-black bg-black text-white shadow-xl' : 'border-gray-100 bg-white hover:border-black/20 text-gray-400'
              }`}
            >
              <Landmark className="w-6 h-6" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Carte Bancaire</span>
              {paymentMethod === 'card' && (
                <motion.div layoutId="pay-blob" className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none" />
              )}
            </button>
            <button
              onClick={() => setPaymentMethod('mobile')}
              className={`flex flex-col items-center gap-4 p-6 rounded-3xl border transition-all duration-500 overflow-hidden relative group ${
                paymentMethod === 'mobile' ? 'border-black bg-black text-white shadow-xl' : 'border-gray-100 bg-white hover:border-black/20 text-gray-400'
              }`}
            >
              <Smartphone className="w-6 h-6" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Mobile Money</span>
              {paymentMethod === 'mobile' && (
                <motion.div layoutId="pay-blob" className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none" />
              )}
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {paymentMethod === 'card' ? (
            <motion.form
               key="card"
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, y: -10 }}
               className="space-y-6"
               onSubmit={handlePayment}
            >
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase text-gray-400 tracking-widest ml-1">Nom du Titulaire</label>
                <Input placeholder="VALENTIN PERLUNA" required className="rounded-2xl border-gray-100 h-14 bg-white focus:ring-black placeholder:text-gray-200" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase text-gray-400 tracking-widest ml-1">Numéro de Carte de Prestige</label>
                <div className="relative">
                  <Input placeholder="0000 0000 0000 0000" required className="rounded-2xl border-gray-100 h-14 bg-white pr-12 focus:ring-black placeholder:text-gray-200" />
                  <CreditCard className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-200" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase text-gray-400 tracking-widest ml-1">Expiration</label>
                  <Input placeholder="12 / 28" required className="rounded-2xl border-gray-100 h-14 bg-white focus:ring-black placeholder:text-gray-200" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase text-gray-400 tracking-widest ml-1">CVC / CVV</label>
                  <Input placeholder="•••" type="password" required className="rounded-2xl border-gray-100 h-14 bg-white focus:ring-black placeholder:text-gray-200" />
                </div>
              </div>
              <Button type="submit" disabled={isProcessing} className="w-full bg-black text-white hover:bg-gray-800 h-16 rounded-full mt-8 text-xs font-bold uppercase tracking-[0.3em] shadow-2xl transition-all active:scale-95">
                 {isProcessing ? (
                   <span className="flex items-center gap-2">
                     <Clock className="w-4 h-4 animate-spin" />
                     Authentification...
                   </span>
                 ) : `Confirmer le Règlement`}
              </Button>
            </motion.form>
          ) : (
            <motion.form
              key="mobile"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
              onSubmit={handlePayment}
            >
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase text-gray-400 tracking-widest ml-1">Opérateur Réseau</label>
                <select className="flex h-14 w-full rounded-2xl border border-gray-100 bg-white px-4 py-1 text-sm shadow-sm transition-all focus:ring-2 focus:ring-black outline-none appearance-none">
                  <option>M-Pesa Prestige</option>
                  <option>Airtel Money Elégance</option>
                  <option>Orange Money Privilège</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase text-gray-400 tracking-widest ml-1">Numéro de Téléphone</label>
                <Input placeholder="+243 ..." type="tel" required className="rounded-2xl border-gray-100 h-14 bg-white focus:ring-black" />
              </div>
              <div className="bg-blue-50/50 p-6 rounded-3xl flex items-start gap-4">
                 <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <ShieldCheck className="w-4 h-4 text-blue-600" />
                 </div>
                 <p className="text-[10px] text-blue-800 italic leading-relaxed uppercase tracking-wider font-medium">Une demande de confirmation sera envoyée instantanément sur votre appareil mobile personnel.</p>
              </div>
              <Button type="submit" disabled={isProcessing} className="w-full bg-black text-white hover:bg-gray-800 h-16 rounded-full mt-8 text-xs font-bold uppercase tracking-[0.3em] shadow-2xl transition-all active:scale-95">
                 {isProcessing ? 'En attente...' : 'Payer avec Mobile Money'}
              </Button>
            </motion.form>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-auto px-6 py-8 flex flex-col items-center gap-4">
        <div className="flex gap-6 opacity-30 grayscale filter invert">
          <img src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg" className="h-3" alt="Visa" />
          <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" className="h-5" alt="Mastercard" />
        </div>
        <div className="flex items-center gap-2 text-gray-300">
          <ShieldCheck className="w-3 h-3" />
          <span className="text-[8px] uppercase font-bold tracking-[0.2em]">Protection de Données Niveau Bancaire</span>
        </div>
      </div>
    </div>
  );
};
