/**
 * ShopPage
 *
 * Separate navigable page displaying all products for sale with category filtering,
 * search query support (?q=), and cart integration.
 */
import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import {
  mergeWithFallbackProducts,
  SHOP_CATEGORIES,
} from "../data/placeholders";
import { fetchProducts } from "../services/api";
import { useScrollReveal } from "../hooks/useScrollReveal";
import { Product } from "../types";
import { cn } from "../lib/utils";
import { Input } from "../components/ui/input";
import { ProductGrid } from "../components/shop/ProductGrid";

export const ShopPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [products, setProducts] = useState<Product[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>(initialQuery);
  const [loading, setLoading] = useState(true);

  const titleRef = useScrollReveal<HTMLHeadingElement>({
    origin: "left",
    distance: "70px",
  });

  // Sync URL query param
  useEffect(() => {
    setSearchQuery(searchParams.get("q") || "");
  }, [searchParams]);

  // Load products from backend API and merge active placeholder products
  useEffect(() => {
    let active = true;
    fetchProducts()
      .catch(() => [] as Product[])
      .then((data) => {
        if (active) setProducts(mergeWithFallbackProducts(data));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Filter by category and search query
  const filteredProducts = products.filter((p) => {
    const matchesCategory =
      activeCategory === "all" || p.category === activeCategory;
    const matchesQuery =
      !searchQuery.trim() ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.ingredients.some((i) =>
        i.toLowerCase().includes(searchQuery.toLowerCase())
      );
    return matchesCategory && matchesQuery;
  });

  return (
    <main className="pt-28 pb-20 min-h-screen bg-pastel-pink">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="text-center mb-10">
          <p className="text-xs uppercase tracking-[0.2em] text-gold-dark font-semibold mb-2">
            Pastelería Online
          </p>
          <h1
            ref={titleRef}
            className="text-3xl sm:text-5xl font-bold text-gray-900 mb-3"
          >
            Nuestra Tienda
          </h1>
          <p className="text-gray-600 max-w-xl mx-auto text-sm sm:text-base">
            Elegí tus tortas, cupcakes y tartas favoritas. Realizá tu pedido y coordiná
            la entrega por Email o WhatsApp.
          </p>
        </div>

        {/* Filter Bar: Categories + Search Input */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-10">
          <div className="flex flex-wrap justify-center gap-2">
            {SHOP_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={cn(
                  "px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300",
                  activeCategory === cat.id
                    ? "bg-rose text-white shadow-md"
                    : "bg-white text-gray-700 border border-blush/50 hover:bg-blush/30"
                )}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <Input
              type="text"
              placeholder="Buscar producto o ingrediente..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (!e.target.value) setSearchParams({});
              }}
              className="pl-9"
            />
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-96 rounded-lg bg-white/60 animate-pulse border border-blush/30"
              />
            ))}
          </div>
        ) : (
          <ProductGrid products={filteredProducts} />
        )}
      </div>
    </main>
  );
};
