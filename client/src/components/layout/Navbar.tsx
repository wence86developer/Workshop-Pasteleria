/**
 * Navbar Component
 *
 * - Transparent background on top of the Hero video (HomePage), transitioning
 *   to solid white with shadow upon scrolling down (> 50px) or on inner pages.
 * - Desktop: "Analia Pasteleria" fixed left | Nav links center | Search, Account, Cart right.
 * - Mobile: Hamburger + Search left | "Analia Pasteleria" centered | Account + Cart right.
 * - Includes Quick Search modal, Account info modal, and Mobile Navigation Sheet.
 */
import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, Search, ShoppingBag, User } from "lucide-react";
import { useScrollPosition } from "../../hooks/useScrollPosition";
import { useCart } from "../../context/CartContext";
import { useSiteSettings } from "../../context/SiteSettingsContext";
import { cn } from "../../lib/utils";
import { Badge } from "../ui/badge";
import { Sheet } from "../ui/sheet";
import { Dialog } from "../ui/dialog";
import { Input } from "../ui/input";
import { Button } from "../ui/button";

const NAV_LINKS = [
  { label: "Inicio", to: "/", hash: "#hero" },
  { label: "Tienda", to: "/shop", hash: "" },
  { label: "Novedades", to: "/", hash: "#news" },
  { label: "Nosotros", to: "/", hash: "#about" },
  { label: "Ubicación", to: "/", hash: "#location" },
  { label: "Contacto", to: "/", hash: "#contact" },
];

export const Navbar: React.FC = () => {
  const scrollY = useScrollPosition();
  const location = useLocation();
  const navigate = useNavigate();
  const { itemCount, openCart } = useCart();
  const { settings } = useSiteSettings();
  const [brandFirst, ...brandRest] = settings.bakery_name.split(" ");

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // On HomePage at top, navbar is transparent; when scrolled or on /shop, solid white
  const isHomePage = location.pathname === "/";
  const isSolid = !isHomePage || scrollY > 50;

  /** Navigate to page or scroll smoothly to section hash */
  const handleNavClick = (to: string, hash: string) => {
    setMobileMenuOpen(false);
    if (to === "/shop") {
      navigate("/shop");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(() => {
        if (hash) {
          const el = document.querySelector(hash);
          el?.scrollIntoView({ behavior: "smooth" });
        }
      }, 120);
    } else if (hash) {
      const el = document.querySelector(hash);
      el?.scrollIntoView({ behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  /** Handle quick product search submission */
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    navigate(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
    setSearchQuery("");
  };

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-40 transition-all duration-300",
          isSolid
            ? "bg-white/95 backdrop-blur-md text-gray-800 shadow-md py-3"
            : "bg-transparent text-white py-5"
        )}
      >
        <nav
          aria-label="Navegación principal"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between"
        >
          {/* Mobile Left: Hamburger + Search */}
          <div className="flex items-center gap-3 md:hidden">
            <button
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir menú"
              className="p-1.5 rounded-lg hover:bg-blush/20 transition-colors"
            >
              <Menu size={22} />
            </button>
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Buscar productos"
              className="p-1.5 rounded-lg hover:bg-blush/20 transition-colors"
            >
              <Search size={20} />
            </button>
          </div>

          {/* Brand Title: Left on desktop, centered on mobile */}
          <Link
            to="/"
            onClick={() => handleNavClick("/", "#hero")}
            className={cn(
              "text-xl sm:text-2xl font-bold tracking-tight transition-colors",
              "md:static md:translate-x-0",
              isSolid ? "text-gray-900" : "text-white drop-shadow-sm"
            )}
          >
            {brandFirst}{" "}
            {brandRest.length > 0 && (
              <span className="text-rose font-light">
                {brandRest.join(" ")}
              </span>
            )}
          </Link>

          {/* Desktop Center Navigation Links */}
          <ul className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((link) => (
              <li key={link.label}>
                <button
                  onClick={() => handleNavClick(link.to, link.hash)}
                  className={cn(
                    "text-sm font-medium tracking-wide transition-colors hover:text-rose relative py-1",
                    isSolid ? "text-gray-700" : "text-white/95"
                  )}
                >
                  {link.label}
                </button>
              </li>
            ))}
          </ul>

          {/* Right Action Icons (Search on desktop, Account, Cart) */}
          <div className="flex items-center gap-2 sm:gap-4">
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Buscar productos"
              className="hidden md:inline-flex p-2 rounded-lg hover:bg-blush/20 transition-colors"
            >
              <Search size={20} />
            </button>

            <button
              onClick={() => setAccountOpen(true)}
              aria-label="Cuenta de usuario"
              className="p-2 rounded-lg hover:bg-blush/20 transition-colors"
            >
              <User size={20} />
            </button>

            <button
              onClick={openCart}
              aria-label="Abrir carrito de compras"
              className="relative p-2 rounded-lg hover:bg-blush/20 transition-colors"
            >
              <ShoppingBag size={20} />
              {itemCount > 0 && (
                <Badge className="absolute -top-1 -right-1 h-5 min-w-[20px] px-1 text-[11px]">
                  {itemCount}
                </Badge>
              )}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Navigation Drawer */}
      <Sheet
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        side="left"
        title="Analia Pasteleria"
      >
        <ul className="flex flex-col gap-4 mt-2">
          {NAV_LINKS.map((link) => (
            <li key={link.label}>
              <button
                onClick={() => handleNavClick(link.to, link.hash)}
                className="w-full text-left py-2.5 px-3 rounded-lg text-base font-medium text-gray-800 hover:bg-pastel-pink hover:text-rose transition-colors"
              >
                {link.label}
              </button>
            </li>
          ))}
        </ul>
      </Sheet>

      {/* Quick Product Search Modal */}
      <Dialog
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Buscar en la tienda"
      >
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <Input
            type="text"
            placeholder="Ej: Red Velvet, Cupcakes, Lemon Pie..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            autoFocus
          />
          <Button type="submit">Buscar</Button>
        </form>
      </Dialog>

      {/* User Account Modal */}
      <Dialog
        open={accountOpen}
        onClose={() => setAccountOpen(false)}
        title="Mi Cuenta"
      >
        <div className="space-y-4 text-sm text-gray-600">
          <p>
            Bienvenida/o a <strong>Analia Pasteleria</strong>. Podés realizar tus pedidos
            directamente desde nuestra tienda sin necesidad de registrarte.
          </p>
          <div className="p-4 rounded-lg bg-pastel-pink border border-blush/40">
            <p className="font-medium text-gray-800 mb-1">¿Tenés un pedido en curso?</p>
            <p>
              Revisá tu carrito o escribinos por WhatsApp para seguimiento personalizado.
            </p>
          </div>
          <Button
            className="w-full"
            onClick={() => {
              setAccountOpen(false);
              navigate("/shop");
            }}
          >
            Ir a la Tienda
          </Button>
          <div className="pt-2 border-t border-blush/30 text-center">
            <button
              type="button"
              onClick={() => {
                setAccountOpen(false);
                navigate("/admin/login");
              }}
              className="text-xs text-gray-500 hover:text-rose transition-colors"
            >
              Acceso Administrador
            </button>
          </div>
        </div>
      </Dialog>
    </>
  );
};
