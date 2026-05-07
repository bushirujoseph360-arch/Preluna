import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { db } from '../lib/firebase';
import { collection, onSnapshot, doc, setDoc, deleteDoc, query, where } from 'firebase/firestore';
import { toast } from 'react-hot-toast';

export interface CartItem {
  productId: string;
  quantity: number;
  name: string;
  price: number;
  imageUrl: string;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (product: any) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  total: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    if (!user) {
      setItems([]);
      return;
    }

    const cartRef = collection(db, 'carts', user.uid, 'items');
    return onSnapshot(cartRef, (snapshot) => {
      const cartItems = snapshot.docs.map(doc => ({
        productId: doc.id,
        ...doc.data()
      })) as CartItem[];
      setItems(cartItems);
    });
  }, [user]);

  const addToCart = async (product: any) => {
    if (!user) {
      toast.error('Veuillez vous connecter pour ajouter au panier');
      return;
    }

    const itemRef = doc(db, 'carts', user.uid, 'items', product.id);
    const existingItem = items.find(item => item.productId === product.id);
    
    try {
      await setDoc(itemRef, {
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl,
        quantity: (existingItem?.quantity || 0) + 1,
        updatedAt: new Date().toISOString()
      });
      toast.success(`${product.name} ajouté au panier`);
    } catch (error) {
      toast.error('Erreur lors de l\'ajout au panier');
    }
  };

  const removeFromCart = async (productId: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'carts', user.uid, 'items', productId));
    } catch (error) {
      toast.error('Erreur lors de la suppression');
    }
  };

  const updateQuantity = async (productId: string, quantity: number) => {
    if (!user || quantity < 1) return;
    const itemRef = doc(db, 'carts', user.uid, 'items', productId);
    try {
      await setDoc(itemRef, { quantity }, { merge: true });
    } catch (error) {
      toast.error('Erreur lors de la mise à jour');
    }
  };

  const clearCart = async () => {
    // This is simplified, usually we'd batch delete
    items.forEach(async item => {
       await deleteDoc(doc(db, 'carts', user!.uid, 'items', item.productId));
    });
  };

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addToCart, removeFromCart, updateQuantity, clearCart, total }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
};
