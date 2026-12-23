import React, { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ShoppingBag,
  ClipboardList,
  PieChart,
  FileText,
  Image as ImageIcon,
  Images,
  Sparkles,
  Mail,
  Users,
  Settings,
  Database,
  ChevronDown,
  ChevronRight,
  LogOut,
  Menu,
  X,
  ExternalLink,
  Cake,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { UserRole } from "../../types";
import { cn } from "../../lib/utils";

interface NavItem {
  label: string;
  to: string;
  icon: React.ReactNode;
  roles: UserRole[];
  end?: boolean;
}

interface NavSection {
  id: string;
  title: string;
  items: NavItem[];
}

const NAV_SECTIONS: NavSection[] = [
  {
    id: "general",
    title: "General",
    items: [
      {
        label: "Dashboard",
        to: "/admin",
        icon: <LayoutDashboard size={18} />,
        roles: ["admin", "editor", "author", "order_manager"],
        end: true,
      },
    ],
  },
  {
    id: "operations",
    title: "Tienda & Pedidos",
    items: [
      {
        label: "Pedidos",
        to: "/admin/orders",
        icon: <ClipboardList size={18} />,
        roles: ["admin", "editor", "order_manager"],
      },
      {
        label: "Catálogo",
        to: "/admin/catalog",
        icon: <ShoppingBag size={18} />,
        roles: ["admin", "editor"],
      },
      {
        label: "Gráficos de Ventas",
        to: "/admin/analytics",
        icon: <PieChart size={18} />,
        roles: ["admin", "editor", "order_manager"],
      },
    ],
  },
  {
    id: "content",
    title: "Contenido & Marketing",
    items: [
      {
        label: "Artículos & SEO",
        to: "/admin/articles",
        icon: <FileText size={18} />,
        roles: ["admin", "editor", "author"],
      },
      {
        label: "Promociones & Home",
        to: "/admin/content",
        icon: <Sparkles size={18} />,
        roles: ["admin", "editor"],
      },
      {
        label: "Biblioteca Multimedia",
        to: "/admin/media",
        icon: <ImageIcon size={18} />,
        roles: ["admin", "editor", "author"],
      },
      {
        label: "Galería del Sitio",
        to: "/admin/gallery",
        icon: <Images size={18} />,
        roles: ["admin"],
      },
      {
        label: "Mensajes & Reservas",
        to: "/admin/contacts",
        icon: <Mail size={18} />,
        roles: ["admin", "editor", "order_manager"],
      },
    ],
  },
  {
    id: "system",
    title: "Sistema & SQLite",
    items: [
      {
        label: "Usuarios & Roles",
        to: "/admin/users",
        icon: <Users size={18} />,
        roles: ["admin"],
      },
      {
        label: "Configuración del Sitio",
        to: "/admin/settings",
        icon: <Settings size={18} />,
        roles: ["admin", "editor"],
      },
      {
        label: "Vista Base de Datos",
        to: "/admin/database",
        icon: <Database size={18} />,
        roles: ["admin"],
      },
    ],
  },
];

const ROLE_LABELS: Record<UserRole, string> = {
  admin: "Administrador",
  editor: "Editor",
  author: "Autor",
  order_manager: "Gestor de Pedidos",
};

export const AdminLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsedSections, setCollapsedSections] = useState<
    Record<string, boolean>
  >({});

  const toggleSection = (id: string) => {
    setCollapsedSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleLogout = () => {
    logout();
    navigate("/admin/login");
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-blush/40">
      {/* Brand Logo */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-blush/30">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-pastel-pink border border-blush/60 flex items-center justify-center text-rose">
            <Cake size={20} />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-900 leading-tight">
              Analia <span className="text-rose font-normal">Admin</span>
            </p>
            <p className="text-[11px] text-gray-400">Panel de Gestión</p>
          </div>
        </div>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 text-gray-500 hover:text-gray-800"
          aria-label="Cerrar menú"
        >
          <X size={20} />
        </button>
      </div>

      {/* Foldable Sections */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-4">
        {NAV_SECTIONS.map((section) => {
          const visibleItems = section.items.filter(
            (item) => user && item.roles.includes(user.role)
          );
          if (visibleItems.length === 0) return null;

          const isCollapsed = !!collapsedSections[section.id];

          return (
            <div key={section.id}>
              <button
                type="button"
                onClick={() => toggleSection(section.id)}
                className="w-full flex items-center justify-between px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-gray-400 hover:text-gray-700"
              >
                <span>{section.title}</span>
                {isCollapsed ? (
                  <ChevronRight size={14} />
                ) : (
                  <ChevronDown size={14} />
                )}
              </button>

              {!isCollapsed && (
                <ul className="mt-1 space-y-1">
                  {visibleItems.map((item) => (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.end}
                        onClick={() => setMobileOpen(false)}
                        className={({ isActive }) =>
                          cn(
                            "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                            isActive
                              ? "bg-pastel-pink text-rose border border-blush/50"
                              : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                          )
                        }
                      >
                        {item.icon}
                        <span>{item.label}</span>
                      </NavLink>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </nav>

      {/* User Profile & Logout */}
      <div className="p-4 border-t border-blush/30 bg-pastel-pink/20">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-gray-900 truncate">
              {user?.name}
            </p>
            <p className="text-[11px] text-gold-dark font-medium">
              {user ? ROLE_LABELS[user.role] : ""}
            </p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-gray-700 bg-white border border-blush/50 hover:bg-pastel-pink hover:text-rose transition-colors"
        >
          <LogOut size={15} />
          Cerrar Sesión
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#FDF9FA]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] h-full z-10">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-blush/30 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-gray-600 hover:bg-pastel-pink"
              aria-label="Abrir menú lateral"
            >
              <Menu size={20} />
            </button>
            <span className="text-sm font-medium text-gray-500 hidden sm:inline">
              Administración de Contenido y Tienda
            </span>
          </div>

          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border border-blush/60 text-gray-700 hover:bg-pastel-pink hover:text-rose transition-colors"
          >
            <ExternalLink size={14} />
            Ver Tienda Pública
          </a>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
