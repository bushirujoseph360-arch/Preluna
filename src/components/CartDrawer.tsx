import React, { useState } from 'react';
import { useCart } from '../contexts/CartContext';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Trash2, Plus, Minus, CreditCard, Smartphone, ShoppingBag, ArrowRight } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Checkout } from './Checkout';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ isOpen, onClose }) => {
  const { items, removeFromCart, updateQuantity, total } = useCart();
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  if (isCheckingOut) {
    return (
      <Sheet open={isOpen} onOpenChange={(val) => { if (!val) { onClose(); setIsCheckingOut(false); } }}>
        <SheetContent className="w-full sm:max-w-md">
           <Checkout onBack={() => setIsCheckingOut(false)} onComplete={() => { onClose(); setIsCheckingOut(false); }} />
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-md flex flex-col h-full bg-[#fcfcfc] border-none shadow-2xl">
        <SheetHeader className="pb-8 border-b border-gray-100">
          <SheetTitle className="font-serif text-3xl italic">Votre Panier <span className="text-pink-500 font-bold not-italic">.</span></SheetTitle>
          <p className="text-[10px] uppercase tracking-[0.3em] font-bold text-gray-300">Sélection Exclusive</p>
        </SheetHeader>

        <ScrollArea className="flex-1 -mx-6 px-6 py-8">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-32 text-center">
              <div className="w-20 h-20 rounded-full bg-gray-50 flex items-center justify-center mb-6">
                <ShoppingBag className="w-8 h-8 text-gray-200" />
              </div>
              <p className="font-serif text-xl italic text-gray-400">Le panier est encore vide</p>
              <Button 
                variant="link" 
                onClick={onClose} 
                className="mt-4 text-[10px] uppercase tracking-widest font-bold text-black hover:text-pink-600 no-underline"
              >
                Commencer la visite
              </Button>
            </div>
          ) : (
            <div className="space-y-10">
              {items.map((item) => (
                <div key={item.productId} className="flex gap-6 group">
                  <div className="w-24 h-32 bg-gray-100 rounded-2xl overflow-hidden flex-shrink-0 shadow-sm transition-transform group-hover:scale-105 duration-500">
                    <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 flex flex-col justify-between py-1">
                    <div>
                      <h4 className="font-serif text-lg italic text-gray-900 leading-tight">{item.name}</h4>
                      <p className="text-sm font-bold mt-2 text-gray-950">
                        ${item.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 border border-gray-100 rounded-full px-3 py-1 bg-white shadow-sm">
                        <button
                          onClick={() => updateQuantity(item.productId, Math.max(1, item.quantity - 1))}
                          className="hover:text-pink-500 transition-colors"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-bold text-xs w-4 text-center">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          className="hover:text-pink-500 transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.productId)}
                        className="p-2 text-gray-100 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>

        {items.length > 0 && (
          <div className="pt-8 pb-4 space-y-6 border-t border-gray-100 mt-auto bg-white/50 backdrop-blur-sm -mx-6 px-6">
            <div className="space-y-4">
              <div className="flex justify-between items-center text-gray-400">
                <span className="text-[10px] font-bold uppercase tracking-widest">Sous-total</span>
                <span className="text-sm font-bold text-gray-900">${total.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between items-center text-gray-400">
                <span className="text-[10px] font-bold uppercase tracking-widest">Livraison</span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-pink-500">Offerte</span>
              </div>
              <Separator className="bg-gray-50" />
              <div className="flex justify-between items-center">
                <span className="font-serif text-xl italic text-gray-900">Total</span>
                <span className="text-2xl font-black text-black">${total.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>
            <Button
              className="w-full h-16 rounded-full bg-black text-white hover:bg-gray-800 text-xs font-bold uppercase tracking-[0.2em] shadow-xl transition-all active:scale-95 flex items-center justify-center gap-3"
              onClick={() => setIsCheckingOut(true)}
            >
              Commander maintenant
              <ArrowRight className="w-4 h-4" />
            </Button>
            <p className="text-center text-[10px] text-gray-300 uppercase tracking-widest font-bold">
              Paiement 100% sécurisé et livraison garantie
            </p>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
};
