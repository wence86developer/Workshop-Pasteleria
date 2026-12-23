/**
 * LocationSection Component
 *
 * Displays a photo of the bakery storefront alongside an interactive map,
 * address details, and opening hours.
 */
import React from "react";
import { MapPin, Clock } from "lucide-react";
import { BAKERY_INFO } from "../../data/placeholders";
import { useSiteSettings } from "../../context/SiteSettingsContext";
import { useScrollReveal } from "../../hooks/useScrollReveal";

export const LocationSection: React.FC = () => {
  const { settings } = useSiteSettings();
  const titleRef = useScrollReveal<HTMLHeadingElement>({
    origin: "left",
    distance: "70px",
  });

  return (
    <section id="location" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-xs uppercase tracking-[0.2em] text-gold-dark font-semibold mb-2">
            Visitanos
          </p>
          <h2
            ref={titleRef}
            className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3"
          >
            Nuestra Ubicación
          </h2>
          <p className="text-gray-600 max-w-xl mx-auto text-sm sm:text-base">
            Te esperamos en nuestro local para disfrutar de nuestras delicias recién horneadas
            o retirar tu pedido.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {/* Bakery Photo + Info */}
          <div className="flex flex-col justify-between rounded-lg overflow-hidden border border-blush/40 shadow-md bg-pastel-pink/40">
            <div className="overflow-hidden h-64 sm:h-72 group">
              <img
                src={BAKERY_INFO.storefrontImage}
                alt="Fachada y vitrina de Analia Pasteleria"
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="p-6 space-y-3">
              <div className="flex items-start gap-3">
                <MapPin className="text-rose shrink-0 mt-0.5" size={20} />
                <div>
                  <h3 className="font-semibold text-gray-900">Dirección</h3>
                  <p className="text-sm text-gray-600">{settings.address}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="text-rose shrink-0 mt-0.5" size={20} />
                <div>
                  <h3 className="font-semibold text-gray-900">Horarios de Atención</h3>
                  <p className="text-sm text-gray-600">{settings.hours}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Map */}
          <div className="rounded-lg overflow-hidden shadow-md border border-blush/40 min-h-[360px]">
            <iframe
              title={`Mapa de ubicación de ${settings.bakery_name}`}
              src={settings.map_embed_url}
              width="100%"
              height="100%"
              style={{ border: 0, minHeight: "360px" }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </section>
  );
};
