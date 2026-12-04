/**
 * CartPanel Component
 *
 * Slide-out panel from the right side of the site (using shadcn Sheet).
 * Displays selected products, running total, remove/quantity controls,
 * and transitions to OrderForm to initiate order via Email or WhatsApp.
 */
import React, { useState } from "react";
import { ShoppingBag } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { Button } from "../ui/button";
import { Sheet } from "../ui/sheet";
import { CartItemRow } from "./CartItemRow";
import { OrderForm } from "./OrderForm";

export const CartPanel: React.FC = () => {
  const {
    items,
    isCartOpen,
    closeCart,
    removeItem,
    updateQuantity,
    clearCart,
    total,
  } = useCart();

  const [step, setStep] = useState<"cart" | "checkout">("cart");

  const handleClose = () => {
    setStep("cart");
    closeCart();
  };

  const handleOrderSuccess = () => {
    clearCart();
    setTimeout(() => {
      handleClose();
    }, 300);
  };

  return (
    <Sheet
      open={isCartOpen}
      onClose={handleClose}
      side="right"
      title={step === "cart" ? "Tu Carrito de Compras" : "Finalizar Pedido"}
    >
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-center text-gray-500">
          <ShoppingBag size={42} className="text-blush mb-3" />
          <p className="text-sm font-medium text-gray-700">
            Tu carrito está vacío
          </p>
          <p className="text-xs text-gray-400 mt-1">
            Explorá nuestra tienda y agregá tus delicias favoritas.
          </p>
        </div>
      ) : step === "cart" ? (
        <div className="flex flex-col h-full justify-between">
          <div className="divide-y divide-blush/20">
            {items.map((item) => (
              <CartItemRow
                key={item.product.id}
                item={item}
                onUpdateQuantity={updateQuantity}
                onRemove={removeItem}
              />
            ))}
          </div>

          <div className="pt-6 mt-6 border-t border-blush/40 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-base font-semibold text-gray-700">Total</span>
              <span className="text-2xl font-bold text-gold-dark">
                ${total.toFixed(2)}
              </span>
            </div>

            <Button
              className="w-full py-6 text-base"
              onClick={() => setStep("checkout")}
            >
              Iniciar Pedido
            </Button>
          </div>
        </div>
      ) : (
        <OrderForm
          items={items}
          total={total}
          onBack={() => setStep("cart")}
          onSuccess={handleOrderSuccess}
        />
      )}
    </Sheet>
  );
};
