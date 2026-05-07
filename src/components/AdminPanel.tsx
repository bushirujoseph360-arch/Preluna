import React, { useState, useEffect } from 'react';
import { collection, addDoc, updateDoc, deleteDoc, doc, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Trash2, Edit2, Plus, Search, ExternalLink, Package, DollarSign, Tag, Clock } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';

export const AdminPanel: React.FC = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    price: 0,
    imageUrl: '',
    category: 'Accessoires',
    stock: 0,
    description: ''
  });

  useEffect(() => {
    const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
      setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (currentProduct) {
        await updateDoc(doc(db, 'products', currentProduct.id), {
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
      resetForm();
    } catch (error) {
       console.error(error);
       toast.error('Une erreur est survenue');
    }
  };

  const resetForm = () => {
    setFormData({ name: '', price: 0, imageUrl: '', category: 'Accessoires', stock: 0, description: '' });
    setCurrentProduct(null);
    setIsEditing(false);
  };

  const handleEdit = (product: any) => {
    setCurrentProduct(product);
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
    if (confirm('Voulez-vous vraiment supprimer cet article ?')) {
      try {
        await deleteDoc(doc(db, 'products', id));
        toast.success('Article supprimé');
      } catch (error) {
        toast.error('Erreur lors de la suppression');
      }
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Header Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input 
            placeholder="Rechercher par nom ou catégorie..." 
            className="pl-10 h-11 bg-white border-gray-100 rounded-xl"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <Dialog open={isEditing} onOpenChange={setIsEditing}>
          <Button 
            onClick={() => { resetForm(); setIsEditing(true); }}
            className="h-11 px-8 bg-black text-white hover:bg-gray-800 rounded-xl flex items-center gap-2 text-xs font-bold uppercase tracking-widest"
          >
            <Plus className="w-4 h-4" />
            Nouvel Article
          </Button>
          <DialogContent className="max-w-md p-8 rounded-[2rem] border-none shadow-2xl">
            <DialogHeader className="mb-6">
              <DialogTitle className="font-serif text-3xl italic">{currentProduct ? 'Éditer l\'Article' : 'Ajouter un Article'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400">Nom</label>
                <Input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required className="bg-gray-50 border-gray-100 h-11" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400">Prix ($)</label>
                  <Input type="number" value={formData.price} onChange={e => setFormData({ ...formData, price: Number(e.target.value) })} required className="bg-gray-50 border-gray-100 h-11" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400">Stock</label>
                  <Input type="number" value={formData.stock} onChange={e => setFormData({ ...formData, stock: Number(e.target.value) })} required className="bg-gray-50 border-gray-100 h-11" />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400">URL Image</label>
                <Input value={formData.imageUrl} onChange={e => setFormData({ ...formData, imageUrl: e.target.value })} required className="bg-gray-50 border-gray-100 h-11" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400">Catégorie</label>
                <select 
                  value={formData.category} 
                  onChange={e => setFormData({ ...formData, category: e.target.value })} 
                  className="w-full bg-gray-50 border-gray-100 rounded-lg h-11 px-3 text-sm focus:ring-2 focus:ring-black outline-none"
                >
                  <option value="Sacs à main">Sacs à main</option>
                  <option value="Bijoux">Bijoux</option>
                  <option value="Accessoires">Accessoires</option>
                </select>
              </div>
              <DialogFooter className="mt-8">
                <Button type="submit" className="w-full bg-black text-white hover:bg-gray-800 h-12 rounded-full text-[10px] uppercase tracking-widest font-bold">
                  {currentProduct ? 'Mettre à jour' : 'Ajouter à la boutique'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Product List Dashboard */}
      <Card className="border-none shadow-none rounded-[2rem] overflow-hidden bg-white">
        <Table>
          <TableHeader className="bg-gray-50/50">
            <TableRow className="border-gray-100 hover:bg-transparent">
              <TableHead className="w-20 py-6 pl-8 font-bold text-[10px] uppercase tracking-widest text-gray-400">Aperçu</TableHead>
              <TableHead className="py-6 font-bold text-[10px] uppercase tracking-widest text-gray-400">Informations</TableHead>
              <TableHead className="py-6 font-bold text-[10px] uppercase tracking-widest text-gray-400">Catégorie</TableHead>
              <TableHead className="py-6 font-bold text-[10px] uppercase tracking-widest text-gray-400">Stock & Prix</TableHead>
              <TableHead className="py-6 pr-8 text-right font-bold text-[10px] uppercase tracking-widest text-gray-400">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredProducts.map((product) => (
              <TableRow key={product.id} className="border-gray-50 group hover:bg-gray-50/30 transition-colors">
                <TableCell className="py-6 pl-8">
                  <div className="relative w-14 h-14 rounded-2xl overflow-hidden bg-gray-100 shadow-sm border border-gray-100">
                    <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                  </div>
                </TableCell>
                <TableCell className="py-6">
                  <div className="flex flex-col gap-1">
                    <span className="font-serif text-lg text-gray-900 leading-tight">{product.name}</span>
                    <span className="text-[10px] text-gray-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {product.createdAt ? new Date(product.createdAt).toLocaleDateString() : 'Date inconnue'}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="py-6">
                  <div className="flex items-center gap-2 px-3 py-1 bg-gray-100/50 rounded-full w-fit">
                    <Tag className="w-3 h-3 text-gray-400" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-gray-600">{product.category}</span>
                  </div>
                </TableCell>
                <TableCell className="py-6">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                       <DollarSign className="w-3 h-3 text-pink-500" />
                       <span className="text-sm font-bold">${product.price}</span>
                    </div>
                    <div className="flex items-center gap-2">
                       <Package className="w-3 h-3 text-gray-300" />
                       <span className={`text-[10px] font-bold uppercase tracking-widest ${product.stock < 5 ? 'text-red-500' : 'text-gray-400'}`}>
                         {product.stock} en stock
                       </span>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="py-6 pr-8 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => handleEdit(product)}
                      className="rounded-xl h-9 w-9 hover:bg-white hover:text-blue-600 border border-transparent hover:border-blue-100 shadow-none transition-all"
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => handleDelete(product.id)}
                      className="rounded-xl h-9 w-9 hover:bg-white hover:text-red-600 border border-transparent hover:border-red-100 shadow-none transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {filteredProducts.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="py-20 text-center">
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center">
                      <Search className="w-6 h-6 text-gray-200" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Aucun article trouvé</p>
                      <p className="text-xs text-gray-300 mt-1">Essayez d'ajuster vos filtres de recherche.</p>
                    </div>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
      
      {/* Footer Info */}
      <div className="p-8 bg-gray-900 rounded-[2rem] text-white flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center">
            <Package className="w-6 h-6 text-pink-400" />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-widest font-bold text-gray-400">Total Inventaire</p>
            <p className="text-2xl font-serif italic">{products.length} Articles <span className="text-pink-500 font-bold not-italic">.</span></p>
          </div>
        </div>
        <div className="flex items-center gap-8">
           <div className="text-center md:text-right">
             <p className="text-[10px] uppercase tracking-widest font-bold text-gray-400">Valeur Stock</p>
             <p className="text-xl font-bold">${products.reduce((acc, p) => acc + (p.price * p.stock), 0).toLocaleString()}</p>
           </div>
           <Button variant="outline" className="border-white/20 text-white hover:bg-white hover:text-black rounded-xl h-12 px-6 text-[10px] font-bold uppercase tracking-widest">
             <ExternalLink className="w-4 h-4 mr-2" />
             Exporter Rapport
           </Button>
        </div>
      </div>
    </div>
  );
};
