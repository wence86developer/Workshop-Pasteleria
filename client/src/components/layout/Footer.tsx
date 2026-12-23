/**
 * Footer Component
 *
 * Displays brand title, an elegant message, contact details (email & phone),
 * and quick navigation links for Analia Pasteleria.
 */
import React from "react";
import { Link } from "react-router-dom";
import { Mail, Phone, MapPin, Heart } from "lucide-react";
import { useSiteSettings } from "../../context/SiteSettingsContext";

export const Footer: React.FC = () => {
  const { settings } = useSiteSettings();
  const [firstWord, ...restWords] = settings.bakery_name.split(" ");
  return (
    <footer className="bg-white border-t border-blush/50 text-gray-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Brand & Elegant Message */}
          <div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">
              {firstWord}{" "}
              {restWords.length > 0 && (
                <span className="text-rose font-light">
                  {restWords.join(" ")}
                </span>
              )}
            </h3>
            <p className="text-sm text-gray-600 leading-relaxed mb-4">
              Endulzamos tus momentos más especiales con pastelería artesanal de autor,
              elaborada cada día con ingredientes 100% naturales y dedicación absoluta.
            </p>
            <div className="flex items-center gap-3">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram de Analia Pasteleria"
                className="p-2 rounded-lg bg-pastel-pink text-rose hover:bg-blush/50 transition-colors"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
            </div>
          </div>

          {/* Navigation Links */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-gold-dark mb-4">
              Navegación
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-rose transition-colors">
                  Inicio
                </Link>
              </li>
              <li>
                <Link to="/shop" className="hover:text-rose transition-colors">
                  Tienda Online
                </Link>
              </li>
              <li>
                <Link to="/novedades" className="hover:text-rose transition-colors">
                  Novedades
                </Link>
              </li>
              <li>
                <a href="/#gallery" className="hover:text-rose transition-colors">
                  Galería
                </a>
              </li>
              <li>
                <a href="/#about" className="hover:text-rose transition-colors">
                  Sobre Nosotros
                </a>
              </li>
              <li>
                <a href="/#contact" className="hover:text-rose transition-colors">
                  Contacto
                </a>
              </li>
            </ul>
          </div>

          {/* Contact Information */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-gold-dark mb-4">
              Contacto
            </h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2.5">
                <Mail size={16} className="text-rose shrink-0" />
                <a
                  href={`mailto:${settings.email}`}
                  className="hover:text-rose transition-colors"
                >
                  {settings.email}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone size={16} className="text-rose shrink-0" />
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, "")}`}
                  className="hover:text-rose transition-colors"
                >
                  {settings.phone}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin size={16} className="text-rose shrink-0 mt-0.5" />
                <span>{settings.address}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-12 pt-6 border-t border-blush/30 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500 gap-2">
          <p>© {new Date().getFullYear()} Analia Pasteleria. Todos los derechos reservados.</p>
          <p className="flex items-center gap-1">
            Hecho con <Heart size={12} className="text-rose fill-rose" /> para tus celebraciones
          </p>
        </div>
      </div>
    </footer>
  );
};
