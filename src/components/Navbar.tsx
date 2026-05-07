import React, { useState, useEffect } from 'react';
import { ShoppingBag, User as UserIcon, LogOut, Menu, X, ShieldCheck, Sparkles } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { signInWithGoogle, logout } from '../lib/firebase';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { motion, useScroll, useTransform } from 'framer-motion';

interface NavbarProps {
  onOpenCart: () => void;
  onOpenAdmin: () => void;
  onSelectCategory: (category: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenCart, onOpenAdmin, onSelectCategory }) => {
  const { user, isAdmin } = useAuth();
  const { items } = useCart();
  const { scrollY } = useScroll();
  
  const backgroundColor = useTransform(
    scrollY,
    [0, 100],
    ['rgba(255, 255, 255, 0)', 'rgba(255, 255, 255, 0.95)']
  );
  
  const borderOpacity = useTransform(
    scrollY,
    [0, 100],
    ['rgba(243, 244, 246, 0)', 'rgba(243, 244, 246, 1)']
  );

  const categories = [
    { name: 'Collections', filter: 'Tous' },
    { name: 'Sacs', filter: 'Sacs à main' },
    { name: 'Bijoux', filter: 'Bijoux' },
    { name: 'Accessoires', filter: 'Accessoires' }
  ];

  return (
    <motion.nav 
      style={{ backgroundColor, borderColor: borderOpacity }}
      className="fixed top-0 left-0 right-0 z-50 px-6 sm:px-12 py-6 border-b transition-all duration-500"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Left: Secondary Nav */}
        <div className="hidden md:flex items-center gap-10">
          {categories.slice(1).map((cat) => (
            <button 
              key={cat.name} 
              onClick={() => onSelectCategory(cat.filter)}
              className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500 hover:text-black transition-colors relative group"
            >
              {cat.name}
              <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-black transition-all group-hover:w-full" />
            </button>
          ))}
        </div>

        {/* Center: Brand */}
        <div className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center">
          <button 
            onClick={() => onSelectCategory('Tous')} 
            className="text-2xl sm:text-3xl font-serif tracking-tighter italic text-gray-900 group"
          >
            Perluna<span className="text-pink-500 font-bold not-italic transition-transform group-hover:scale-125 inline-block">.</span>
          </button>
          <div className="hidden sm:flex items-center gap-1 mt-1">
             <div className="h-[1px] w-4 bg-gray-200" />
             <span className="text-[8px] uppercase tracking-[0.4em] text-gray-300 font-bold">Maison de Luxe</span>
             <div className="h-[1px] w-4 bg-gray-200" />
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-3 sm:gap-6">
          {isAdmin && (
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={onOpenAdmin} 
              className="text-pink-600 hover:bg-pink-50 rounded-full transition-all active:scale-95"
            >
              <ShieldCheck className="w-5 h-5" />
            </Button>
          )}

          <div className="relative group">
            <Button 
              variant="ghost" 
              size="icon" 
              className="relative hover:bg-gray-50 rounded-full transition-all active:scale-95" 
              onClick={onOpenCart}
            >
              <ShoppingBag className="w-5 h-5 text-gray-800" />
              {items.length > 0 && (
                <Badge className="absolute -top-1 -right-1 w-4 h-4 flex items-center justify-center p-0 bg-black text-[8px] font-black border-2 border-white">
                  {items.length}
                </Badge>
              )}
            </Button>
          </div>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger className="relative w-9 h-9 cursor-pointer rounded-full outline-none border border-gray-100 p-0.5 transition-all hover:border-black active:scale-95">
                <Avatar className="w-full h-full">
                  <AvatarImage src={user.photoURL || ''} className="object-cover" />
                  <AvatarFallback className="bg-gray-50 text-[10px] font-bold">{user.displayName?.charAt(0)}</AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 p-2 rounded-2xl border-gray-100 shadow-2xl mt-4">
                <div className="px-3 py-3 mb-2">
                  <p className="text-[10px] uppercase tracking-widest font-bold text-gray-400">Compte Client</p>
                  <p className="text-sm font-serif italic truncate text-gray-900 mt-1">{user.displayName}</p>
                </div>
                <DropdownMenuSeparator className="bg-gray-50 mb-2" />
                {isAdmin && (
                  <DropdownMenuItem onClick={onOpenAdmin} className="rounded-xl py-2 cursor-pointer focus:bg-pink-50 focus:text-pink-600">
                    <ShieldCheck className="w-4 h-4 mr-3" />
                    <span className="text-[10px] uppercase tracking-widest font-bold">Administration</span>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem className="rounded-xl py-2 cursor-pointer focus:bg-gray-50">
                  <UserIcon className="w-4 h-4 mr-3 text-gray-400" />
                  <span className="text-[10px] uppercase tracking-widest font-bold">Mes Commandes</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-gray-50 my-2" />
                <DropdownMenuItem onClick={logout} className="rounded-xl py-2 cursor-pointer text-red-500 focus:bg-red-50 focus:text-red-600">
                  <LogOut className="w-4 h-4 mr-3" />
                  <span className="text-[10px] uppercase tracking-widest font-bold">Déconnexion</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button 
              size="sm" 
              onClick={signInWithGoogle} 
              className="hidden sm:flex bg-black hover:bg-gray-800 text-white rounded-full px-6 text-[10px] uppercase tracking-[0.2em] font-bold shadow-lg"
            >
              Connexion
            </Button>
          )}

          <div className="md:hidden">
            <Sheet>
              <SheetTrigger render={<Button variant="ghost" size="icon" className="group rounded-full hover:bg-gray-50 transition-all" />}>
                  <Menu className="w-6 h-6 transition-transform group-hover:rotate-180" />
              </SheetTrigger>
              <SheetContent side="right" className="w-full sm:max-w-xs border-none p-0 flex flex-col">
                <div className="p-8 border-b border-gray-50">
                   <h2 className="text-3xl font-serif italic tracking-tighter">Perluna<span className="text-pink-500 font-bold not-italic">.</span></h2>
                   <p className="text-[10px] uppercase tracking-[0.3em] font-bold text-gray-300 mt-2">Maison de Couture</p>
                </div>
                <div className="flex-1 p-8 space-y-8">
                  <div className="space-y-4">
                    <p className="text-[10px] uppercase tracking-widest font-bold text-gray-400">Collections</p>
                    <div className="flex flex-col gap-6">
                      {categories.map((cat) => (
                        <button 
                          key={cat.name} 
                          onClick={() => {
                            onSelectCategory(cat.filter);
                          }}
                          className="text-2xl font-serif italic text-left hover:text-pink-500 transition-colors"
                        >
                          {cat.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="p-8 bg-gray-50">
                  {!user && (
                    <Button onClick={signInWithGoogle} className="w-full bg-black h-12 rounded-full text-xs font-bold uppercase tracking-widest">
                       Se Connecter
                    </Button>
                  )}
                  <div className="mt-8 text-center">
                    <p className="text-[10px] uppercase tracking-widest font-bold text-gray-300 mb-2"> RD Congo • Kinshasa</p>
                    <div className="flex justify-center gap-4 text-gray-400">
                       <Sparkles className="w-3 h-3" />
                       <Sparkles className="w-3 h-3" />
                       <Sparkles className="w-3 h-3" />
                    </div>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </motion.nav>
  );
};
