/**
 * ProductCard Component
 *
 * Displays an individual product in the Shop with:
 * - Image (zoom effect + noticeable shadow on hover)
 * - Title & description
 * - List of natural ingredients
 * - Price & Add to Cart button
 */
import React, { useState } from "react";
import { ShoppingBag, Check } from "lucide-react";
import { Product } from "../../types";
import { useCart } from "../../context/CartContext";
import { resolveMediaUrl } from "../../services/adminApi";
import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);
  const outOfStock = product.stock !== undefined && product.stock <= 0;

  const handleAdd = () => {
    if (outOfStock) return;
    addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <Card className="overflow-hidden group flex flex-col justify-between bg-white card-hover-lift">
      {/* Product Image with zoom effect */}
      <div className="aspect-[4/3] overflow-hidden bg-pastel-pink">
        <img
          src={resolveMediaUrl(product.image)}
          alt={product.name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = "/img/torta0.png";
          }}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
      </div>

      {/* Product Details */}
      <CardContent className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-1.5">
            {product.name}
          </h3>
          <p className="text-xs text-gray-600 mb-3 line-clamp-2">
            {product.description}
          </p>

          {/* Ingredients List */}
          <div className="mb-4">
            <p className="text-[11px] uppercase tracking-wider text-gold-dark font-semibold mb-1">
              Ingredientes
            </p>
            <p className="text-xs text-gray-500 leading-relaxed">
              {product.ingredients.join(" • ")}
            </p>
          </div>
        </div>

        {/* Price + Add to Cart */}
        <div className="flex items-center justify-between pt-3 border-t border-blush/30">
          <span className="text-xl font-bold text-gold-dark">
            ${product.price.toFixed(2)}
          </span>
          <Button
            size="sm"
            onClick={handleAdd}
            disabled={outOfStock}
            className="gap-1.5"
          >
            {outOfStock ? (
              "Sin stock"
            ) : added ? (
              <>
                <Check size={15} />
                Agregado
              </>
            ) : (
              <>
                <ShoppingBag size={15} />
                Agregar
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
