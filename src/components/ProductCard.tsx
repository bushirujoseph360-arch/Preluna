import React from 'react';
import { motion } from 'framer-motion';
import { Heart, ShoppingCart, Edit, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';

interface Product {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  category: string;
  stock: number;
}

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onEdit?: (product: Product) => void;
  onDelete?: (id: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart, onEdit, onDelete }) => {
  const { isAdmin } = useAuth();

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -8 }}
      transition={{ duration: 0.3 }}
      className="group"
    >
      <Card className="overflow-hidden border-none shadow-none bg-transparent">
        <div className="relative aspect-[3/4] overflow-hidden bg-gray-100 rounded-2xl">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          
          {/* Admin Tools */}
          {isAdmin && (onEdit || onDelete) && (
            <div className="absolute top-4 left-4 flex gap-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
              {onEdit && (
                <Button 
                  variant="secondary" 
                  size="icon" 
                  className="rounded-full bg-white/90 backdrop-blur-sm hover:text-blue-600 h-8 w-8"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(product);
                  }}
                >
                  <Edit className="w-3.5 h-3.5" />
                </Button>
              )}
              {onDelete && (
                <Button 
                  variant="secondary" 
                  size="icon" 
                  className="rounded-full bg-white/90 backdrop-blur-sm hover:text-red-600 h-8 w-8"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(product.id);
                  }}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              )}
            </div>
          )}

          <div className="absolute top-4 right-4 flex flex-col gap-2 z-10">
            <Button variant="secondary" size="icon" className="rounded-full bg-white/90 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8">
              <Heart className="w-3.5 h-3.5" />
            </Button>
          </div>

          <div className="absolute bottom-4 left-4 right-4 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 z-10">
             <Button
               className="w-full bg-black text-white hover:bg-gray-800 rounded-full flex items-center justify-center gap-2 h-10 text-xs uppercase tracking-widest font-bold"
               onClick={() => onAddToCart(product)}
             >
               <ShoppingCart className="w-3.5 h-3.5" />
               Ajouter
             </Button>
          </div>

          {product.stock < 5 && product.stock > 0 && (
            <Badge variant="destructive" className="absolute bottom-20 left-4 text-[10px] uppercase tracking-tighter">
              Stock limité
            </Badge>
          )}

          {product.stock === 0 && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-[2px]">
              <Badge variant="outline" className="bg-white/90 text-black border-none uppercase tracking-widest px-4 py-1">
                Epuisé
              </Badge>
            </div>
          )}
        </div>
        <CardContent className="pt-5 px-1">
          <p className="text-[10px] uppercase tracking-[0.2em] text-gray-400 font-medium mb-1.5">{product.category}</p>
          <div className="flex flex-col gap-0.5">
            <h3 className="font-serif text-lg text-gray-900 group-hover:text-black transition-colors leading-snug">
              {product.name}
            </h3>
            <p className="font-sans font-semibold text-base text-gray-950 mt-1">
              ${product.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </p>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};
