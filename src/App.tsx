import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { collection, query, onSnapshot, getDocs, addDoc, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from './lib/firebase';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { CartProvider, useCart } from './contexts/CartContext';
import { Navbar } from './components/Navbar';
import { ProductCard } from './components/ProductCard';
import { CartDrawer } from './components/CartDrawer';
import { AdminPanel } from './components/AdminPanel';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { ShoppingBag, ArrowRight, Instagram, Facebook, Mail, MapPin, Phone, Plus, Gift, Sparkles, Star } from 'lucide-react';
import { toast, Toaster } from 'react-hot-toast';

const INITIAL_PRODUCTS = [
  {
    name: "Perluna Signature Stripe",
    price: 350,
    imageUrl: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&q=80&w=800",
    category: "Sacs à main",
    stock: 12,
    description: "Le sac iconique Perluna aux rayures marine et bordeaux."
  },
  {
    name: "Collier Chaîne d'Or",
    price: 180,
    imageUrl: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&q=80&w=800",
    category: "Bijoux",
    stock: 25,
    description: "Une élégante chaîne en or 18 carats pour sublimer votre cou."
  },
  {
    name: "Sac Floral Printemps",
    price: 290,
    imageUrl: "https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&q=80&w=800",
    category: "Sacs à main",
    stock: 8,
    description: "Un sac à main aux motifs floraux délicats."
  },
  {
    name: "Boucles d'Oreilles Créoles",
    price: 120,
    imageUrl: "https://images.unsplash.com/photo-1635767798638-3e25273a8236?auto=format&fit=crop&q=80&w=800",
    category: "Bijoux",
    stock: 15,
    description: "Créoles en or poli, un classique intemporel."
  },
  {
    name: "Sac Cuir Minimaliste",
    price: 420,
    imageUrl: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&q=80&w=800",
    category: "Sacs à main",
    stock: 5,
    description: "Élégance pure en cuir véritable."
  },
  {
    name: "Montre Or Classique",
    price: 550,
    imageUrl: "https://images.unsplash.com/photo-1524333856102-76673bc8004f?auto=format&fit=crop&q=80&w=800",
    category: "Accessoires",
    stock: 3,
    description: "Précision et luxe à votre poignet."
  }
];

function StoreFront() {
  const { user, isAdmin } = useAuth();
  const { addToCart } = useCart();
  const [products, setProducts] = useState<any[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("Tous");
  
  // Product management state
  const [isEditing, setIsEditing] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    price: 0,
    imageUrl: '',
    category: 'Accessoires',
    stock: 10,
    description: ''
  });

  useEffect(() => {
    // Seed database if empty
    const seedDb = async () => {
      const q = collection(db, 'products');
      const snap = await getDocs(q);
      if (snap.empty) {
        INITIAL_PRODUCTS.forEach(async (p) => {
          await addDoc(q, { ...p, createdAt: new Date().toISOString() });
        });
      }
    };
    seedDb();

    const q = query(collection(db, 'products'));
    return onSnapshot(q, (snapshot) => {
      setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
  }, []);

  const filteredProducts = selectedCategory === "Tous" 
    ? products 
    : products.filter(p => p.category === selectedCategory);

  const categories = ["Tous", ...new Set(products.map(p => p.category))];

  const handleEdit = (product: any) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl,
      category: product.category,
      stock: product.stock,
      description: product.description || ''
    });
    setIsEditing(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Supprimer cet article ?')) {
      try {
        await deleteDoc(doc(db, 'products', id));
        toast.success('Article supprimé');
      } catch (e) {
        toast.error('Erreur lors de la suppression');
      }
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await updateDoc(doc(db, 'products', editingProduct.id), {
          ...formData,
          updatedAt: new Date().toISOString()
        });
        toast.success('Article mis à jour');
      } else {
        await addDoc(collection(db, 'products'), {
          ...formData,
          createdAt: new Date().toISOString()
        });
        toast.success('Article ajouté');
      }
      setIsEditing(false);
      setEditingProduct(null);
    } catch (e) {
      toast.error('Erreur lors de l\'enregistrement');
    }
  };

  return (
    <div className="min-h-screen bg-[#fcfcfc]">
      <Navbar 
        onOpenCart={() => setIsCartOpen(true)} 
        onOpenAdmin={() => setIsAdminOpen(true)} 
        onSelectCategory={(cat) => {
          setSelectedCategory(cat);
          document.getElementById('boutique')?.scrollIntoView({ behavior: 'smooth' });
        }}
      />
      
      {/* Hero Section - Recipe 12 Style */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden bg-white border-b border-gray-100">
        <div className="absolute inset-0 z-0">
          <motion.div 
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 0.15, scale: 1 }}
            transition={{ duration: 2 }}
            className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&q=80&w=2000')] bg-cover bg-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-white via-transparent to-white" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
          >
            <div className="flex items-center justify-center gap-2 mb-8 uppercase tracking-[0.4em] text-[10px] font-bold text-gray-400">
              <Sparkles className="w-3 h-3 text-pink-400" />
              <span>Esthétique Intemporelle</span>
              <Sparkles className="w-3 h-3 text-pink-400" />
            </div>
            
            <h1 className="text-[12vw] sm:text-[8vw] md:text-8xl font-serif text-gray-900 leading-[0.85] tracking-tighter mb-10 lowercase italic">
              Luxe <br className="hidden sm:block" />
              <span className="font-normal not-italic">&</span> Raffinement
            </h1>

            <p className="max-w-xl mx-auto text-gray-500 text-lg sm:text-xl font-light leading-relaxed mb-12">
              L'expérience de la haute couture à portée de main. Perluna Store redéfinit l'élégance moderne.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <Button 
                onClick={() => document.getElementById('boutique')?.scrollIntoView({ behavior: 'smooth' })} 
                className="h-14 px-12 rounded-full bg-black text-white hover:bg-gray-800 transition-all duration-300 text-xs font-bold uppercase tracking-widest group shadow-xl"
              >
                Explorer la Boutique
                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
              <Button 
                variant="ghost"
                className="h-14 px-8 text-black text-xs font-bold uppercase tracking-widest hover:bg-gray-50 luxury-button"
              >
                Notre Histoire
              </Button>
            </div>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-4"
        >
          <span className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">Défiler</span>
          <div className="w-[1px] h-12 bg-gradient-to-b from-gray-200 to-transparent" />
        </motion.div>
      </section>
 
      {/* Featured Items / Stats */}
      <section className="py-24 bg-white border-b border-gray-50">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 sm:grid-cols-3 gap-16">
          <div className="text-center group">
            <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-500">
              <Star className="w-5 h-5 text-gray-900" />
            </div>
            <h3 className="font-serif text-2xl mb-2">Qualité Premium</h3>
            <p className="text-gray-400 text-sm font-light">Matériaux nobles et finitions artisanales irréprochables.</p>
          </div>
          <div className="text-center group">
            <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-500">
              <Gift className="w-5 h-5 text-gray-900" />
            </div>
            <h3 className="font-serif text-2xl mb-2">Service Concierge</h3>
            <p className="text-gray-400 text-sm font-light">Une expérience personnalisée pour chaque client.</p>
          </div>
          <div className="text-center group">
            <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-500">
              <MapPin className="w-5 h-5 text-gray-900" />
            </div>
            <h3 className="font-serif text-2xl mb-2">Livraison Globale</h3>
            <p className="text-gray-400 text-sm font-light">Expédition sécurisée dans plus de 50 pays.</p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main id="boutique" className="max-w-7xl mx-auto px-6 py-32">
        <div className="flex flex-col md:flex-row justify-between items-end gap-12 mb-20">
          <div className="max-w-xl">
            <h2 className="text-[10vw] sm:text-5xl md:text-6xl font-serif text-gray-900 leading-tight mb-8">
              Sélection <br />
              <span className="italic">Automne 2026</span>
            </h2>
            <div className="flex flex-wrap gap-4">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`relative px-2 py-1 text-xs uppercase tracking-widest font-bold transition-all ${
                    selectedCategory === cat 
                    ? 'text-black' 
                    : 'text-gray-300 hover:text-gray-600'
                  }`}
                >
                  {cat}
                  {selectedCategory === cat && (
                    <motion.div layoutId="cat-indicator" className="absolute -bottom-1 left-0 right-0 h-[2px] bg-black" />
                  )}
                </button>
              ))}
            </div>
          </div>
          
          <div className="flex flex-col items-end gap-4">
            <p className="text-gray-400 text-[10px] uppercase tracking-widest font-bold">
              {filteredProducts.length} Articles en ligne
            </p>
            {isAdmin && (
              <Button 
                onClick={() => {
                  setEditingProduct(null);
                  setFormData({ name: '', price: 0, imageUrl: '', category: 'Accessoires', stock: 10, description: '' });
                  setIsEditing(true);
                }} 
                className="bg-black text-white hover:bg-gray-800 rounded-full text-xs font-bold uppercase tracking-widest px-6 h-10 flex items-center gap-2"
              >
                <Plus className="w-3.5 h-3.5" />
                Ajouter un article
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-24">
          <AnimatePresence mode="popLayout">
            {filteredProducts.map((product) => (
              <ProductCard 
                key={product.id} 
                product={product} 
                onAddToCart={(p) => addToCart(p)}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </AnimatePresence>
        </div>
      </main>

      {/* Secondary Hero / Promo */}
      <section className="py-32 bg-gray-900 text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 w-1/2 h-full opacity-30 grayscale">
          <img src="https://images.unsplash.com/photo-1511405946472-a37e3b5ccd47?auto=format&fit=crop&q=80&w=1000" className="w-full h-full object-cover" />
        </div>
        <div className="max-w-7xl mx-auto px-6 relative z-10 grid md:grid-cols-2">
          <div className="max-w-md">
            <h2 className="text-5xl font-serif leading-tight mb-8 lowercase italic">Le sur-mesure <br /><span className="not-italic font-black text-pink-500">Perluna.</span></h2>
            <p className="text-gray-400 font-light mb-12 leading-relaxed">Chaque pièce est une œuvre d'art unique, conçue pour refléter votre personnalité exceptionnelle. Prenez rendez-vous avec nos designers.</p>
            <Button variant="outline" className="border-white/20 text-white hover:bg-white hover:text-black rounded-full text-xs uppercase tracking-widest font-bold py-6 px-10">
              Découvrir la Conciergerie
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white text-gray-900 py-32 px-6 border-t border-gray-50">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-20">
          <div className="space-y-8">
            <h3 className="text-4xl font-serif tracking-tighter italic">Perluna<span className="text-pink-500 font-bold not-italic">.</span></h3>
            <p className="text-gray-400 text-sm font-light leading-relaxed">Une maison d'excellence vouée à l'art du style et de l'élégance contemporaine.</p>
            <div className="flex gap-4">
               <a href="#" className="w-10 h-10 rounded-full border border-gray-100 flex items-center justify-center hover:bg-black hover:text-white transition-all duration-300">
                 <Instagram className="w-4 h-4" />
               </a>
               <a href="#" className="w-10 h-10 rounded-full border border-gray-100 flex items-center justify-center hover:bg-black hover:text-white transition-all duration-300">
                 <Facebook className="w-4 h-4" />
               </a>
            </div>
          </div>
          
          <div className="space-y-8">
            <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-gray-400">Services</h4>
            <div className="flex flex-col gap-4 text-xs font-bold uppercase tracking-widest">
              <a href="#" className="hover:text-pink-500 transition-colors">Notre Boutique</a>
              <a href="#" className="hover:text-pink-500 transition-colors">L'Atelier</a>
              <a href="#" className="hover:text-pink-500 transition-colors">Sur-mesure</a>
              <a href="#" className="hover:text-pink-500 transition-colors">Contact</a>
            </div>
          </div>
 
          <div className="space-y-8">
            <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-gray-400">Légal</h4>
            <div className="flex flex-col gap-4 text-xs font-bold uppercase tracking-widest">
              <a href="#" className="hover:text-pink-500 transition-colors">Confidentialité</a>
              <a href="#" className="hover:text-pink-500 transition-colors">Conditions</a>
              <a href="#" className="hover:text-pink-500 transition-colors">Retours</a>
            </div>
          </div>
 
          <div className="space-y-8">
            <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-gray-400">Exclusivités</h4>
            <p className="text-xs text-gray-400 leading-relaxed">Rejoignez le club privé Perluna pour des invitations exclusives.</p>
            <div className="flex flex-col gap-3">
               <Input placeholder="Votre email" className="bg-gray-50 border-gray-100 placeholder:text-gray-300 h-12" />
               <Button className="bg-black text-white hover:bg-gray-800 text-[10px] uppercase tracking-widest font-bold h-12">S'abonner</Button>
            </div>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto mt-32 pt-8 border-t border-gray-50 flex flex-col md:flex-row justify-between items-center gap-10">
           <p className="text-[10px] text-gray-300 uppercase tracking-widest font-bold">© 2026 Perluna. Tous droits réservés.</p>
           <div className="flex gap-10 items-center opacity-30 grayscale saturate-0">
              <img src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg" className="h-2.5" alt="Visa" />
              <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" className="h-4" alt="Mastercard" />
              <img src="https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg" className="h-2.5" alt="Paypal" />
           </div>
        </div>
      </footer>
 
      {/* Overlays */}
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
      
      {/* Admin Panel Overlay */}
      <Dialog open={isAdminOpen} onOpenChange={setIsAdminOpen}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden p-0 border-none shadow-2xl">
          <div className="flex flex-col h-[90vh]">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-white z-10">
              <DialogTitle className="font-serif text-2xl italic tracking-tight">Panneau de Contrôle <span className="text-pink-500 font-bold not-italic">.</span></DialogTitle>
              <Button variant="ghost" size="icon" onClick={() => setIsAdminOpen(false)} className="rounded-full">
                 <ArrowRight className="w-4 h-4 rotate-180" />
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto p-8 bg-[#fcfcfc]">
              <AdminPanel />
            </div>
          </div>
        </DialogContent>
      </Dialog>
 
      {/* Edit/Add Product Dialog */}
      <Dialog open={isEditing} onOpenChange={setIsEditing}>
        <DialogContent className="max-w-md p-8 border-none rounded-[2rem] overflow-hidden">
          <DialogHeader className="mb-8">
            <DialogTitle className="font-serif text-3xl italic">{editingProduct ? 'Raffiner l\'article' : 'Nouvelle Création'}</DialogTitle>
            <p className="text-gray-400 text-xs font-light tracking-wide uppercase mt-2">Détails de la pièce de collection</p>
          </DialogHeader>
          <form onSubmit={handleSaveProduct} className="space-y-6">
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400">Nom de l'article</label>
              <Input 
                value={formData.name} 
                onChange={e => setFormData({ ...formData, name: e.target.value })} 
                required 
                className="bg-gray-50 border-gray-100 focus:ring-black h-12"
              />
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400">Prix ($)</label>
                <Input 
                  type="number" 
                  value={formData.price} 
                  onChange={e => setFormData({ ...formData, price: Number(e.target.value) })} 
                  required 
                  className="bg-gray-50 border-gray-100 focus:ring-black h-12"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400">Stock</label>
                <Input 
                  type="number" 
                  value={formData.stock} 
                  onChange={e => setFormData({ ...formData, stock: Number(e.target.value) })} 
                  required 
                  className="bg-gray-50 border-gray-100 focus:ring-black h-12"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400">Lien Image</label>
              <Input 
                value={formData.imageUrl} 
                onChange={e => setFormData({ ...formData, imageUrl: e.target.value })} 
                required 
                className="bg-gray-50 border-gray-100 focus:ring-black h-12"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400">Catégorie</label>
              <select 
                value={formData.category} 
                onChange={e => setFormData({ ...formData, category: e.target.value })} 
                className="w-full bg-gray-50 border border-gray-100 rounded-lg focus:ring-2 focus:ring-black h-12 px-3 text-sm"
              >
                <option value="Sacs à main">Sacs à main</option>
                <option value="Bijoux">Bijoux</option>
                <option value="Accessoires">Accessoires</option>
              </select>
            </div>
            <DialogFooter className="mt-10">
              <Button type="submit" className="w-full bg-black text-white hover:bg-gray-800 h-14 rounded-full text-xs font-bold uppercase tracking-[0.2em] shadow-xl">
                {editingProduct ? 'Enregistrer les modifications' : 'Ajouter à la collection'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
 
      <Toaster position="bottom-right" />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <StoreFront />
      </CartProvider>
    </AuthProvider>
  );
}
