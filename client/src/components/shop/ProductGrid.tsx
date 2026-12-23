/**
 * ProductGrid Component
 *
 * Renders a responsive grid of ProductCards with category filter support
 * and empty state handling.
 */
import React from "react";
import { Product } from "../../types";
import { ProductCard } from "./ProductCard";

interface ProductGridProps {
  products: Product[];
}

export const ProductGrid: React.FC<ProductGridProps> = ({ products }) => {
  if (products.length === 0) {
    return (
      <div className="text-center py-16 bg-white rounded-lg border border-blush/40">
        <p className="text-gray-500 text-base">
          No encontramos productos que coincidan con tu búsqueda.
        </p>
      </div>
    );
  }

  return (
    /* Max 3 columns on desktop so product cards have ample width and descriptions remain clearly visible */
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
};
