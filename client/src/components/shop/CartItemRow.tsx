/**
 * CartItemRow Component
 *
 * Displays an individual item inside the Cart slide-out panel with
 * thumbnail, unit price, quantity +/- controls, and remove button.
 */
import React from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import { CartItem } from "../../types";

interface CartItemRowProps {
  item: CartItem;
  onUpdateQuantity: (id: number, qty: number) => void;
  onRemove: (id: number) => void;
}

export const CartItemRow: React.FC<CartItemRowProps> = ({
  item,
  onUpdateQuantity,
  onRemove,
}) => {
  const { product, quantity } = item;

  return (
    <div className="flex gap-3 py-3 border-b border-blush/30">
      <img
        src={product.image}
        alt={product.name}
        className="w-16 h-16 rounded-lg object-cover shrink-0 border border-blush/40"
      />

      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-semibold text-gray-900 truncate">
          {product.name}
        </h4>
        <p className="text-xs text-gold-dark font-medium mt-0.5">
          ${product.price.toFixed(2)} c/u
        </p>

        {/* Quantity Controls */}
        <div className="flex items-center gap-2 mt-2">
          <button
            onClick={() => onUpdateQuantity(product.id, quantity - 1)}
            aria-label="Disminuir cantidad"
            className="p-1 rounded border border-blush hover:bg-pastel-pink text-gray-700"
          >
            <Minus size={13} />
          </button>
          <span className="text-xs font-semibold w-6 text-center">{quantity}</span>
          <button
            onClick={() => onUpdateQuantity(product.id, quantity + 1)}
            aria-label="Aumentar cantidad"
            className="p-1 rounded border border-blush hover:bg-pastel-pink text-gray-700"
          >
            <Plus size={13} />
          </button>
        </div>
      </div>

      {/* Subtotal + Remove */}
      <div className="flex flex-col items-end justify-between">
        <button
          onClick={() => onRemove(product.id)}
          aria-label={`Eliminar ${product.name}`}
          className="text-gray-400 hover:text-red-500 transition-colors p-1"
        >
          <Trash2 size={15} />
        </button>
        <span className="text-sm font-bold text-gray-900">
          ${(product.price * quantity).toFixed(2)}
        </span>
      </div>
    </div>
  );
};
