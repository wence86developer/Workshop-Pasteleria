/**
 * SiteSettingsContext
 *
 * Loads public site settings (`GET /api/settings/public`) and merges them with
 * fallback defaults so any change saved in `/admin/settings` or `/admin/content`
 * is immediately reflected across the public storefront, SEO tags, and order flow.
 *
 * Cross-tab live sync:
 * - Calling `refreshSettings()` re-fetches from the backend and broadcasts an update
 *   via `BroadcastChannel` (and `localStorage` fallback) so other open tabs refresh
 *   immediately as well.
 */
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { BAKERY_INFO } from "../data/placeholders";
import { fetchPublicSettings } from "../services/api";

export interface SiteSettingsMap {
  bakery_name: string;
  chef_name: string;
  email: string;
  phone: string;
  whatsapp_number: string;
  address: string;
  hours: string;
  delivery_enabled: string;
  delivery_hours_start: string;
  delivery_hours_end: string;
  map_embed_url: string;
  seo_default_title: string;
  seo_default_description: string;
  hero_eyebrow: string;
  hero_title: string;
  hero_subtitle: string;
  about_title: string;
  about_text_1: string;
  about_text_2: string;
  [key: string]: string;
}

const DEFAULT_SETTINGS: SiteSettingsMap = {
  bakery_name: "Analia Pasteleria",
  chef_name: BAKERY_INFO.name,
  email: BAKERY_INFO.email,
  phone: BAKERY_INFO.phone,
  whatsapp_number: BAKERY_INFO.whatsappNumber,
  address: BAKERY_INFO.address,
  hours: BAKERY_INFO.hours,
  delivery_enabled: "false",
  delivery_hours_start: "09:00",
  delivery_hours_end: "20:00",
  map_embed_url: BAKERY_INFO.mapEmbedUrl,
  seo_default_title: "Analia Pasteleria | Pastelería Artesanal de Autor",
  seo_default_description:
    "Tortas de autor, cupcakes, tartas, marquises, brownies especiales y mesas dulces elaboradas con ingredientes 100% naturales.",
  hero_eyebrow: "Descubrí nuestra pastelería artesanal",
  hero_title: "Emociones en un bocado. Es una celebración",
  hero_subtitle:
    "Tortas de autor, cupcakes, tartas y mesas dulces elaboradas con ingredientes 100% naturales para hacer inolvidable cada momento especial.",
  about_title: "Emociones en un bocado",
  about_text_1:
    "En Analia Pasteleria, creemos que cada celebración merece un dulce inolvidable. Fundada por la chef pastelera Analía, nuestra cocina combina técnicas clásicas de la pastelería francesa con la calidez de las recetas familiares.",
  about_text_2:
    "Trabajamos exclusivamente con materias primas nobles, ingredientes naturales y productos de estación. Respetamos los tiempos lentos de cada proceso artesanal para lograr texturas sutiles, aromas puros y combinaciones equilibradas.",
};

const SETTINGS_SYNC_KEY = "analia_settings_updated_at";
const SETTINGS_CHANNEL = "analia_site_settings_sync";

interface SiteSettingsContextValue {
  settings: SiteSettingsMap;
  refreshSettings: () => Promise<void>;
}

const SiteSettingsContext = createContext<SiteSettingsContextValue | undefined>(
  undefined
);

export const SiteSettingsProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [settings, setSettings] = useState<SiteSettingsMap>(DEFAULT_SETTINGS);

  const loadSettings = useCallback(async () => {
    try {
      const remote = await fetchPublicSettings();
      setSettings(() => {
        const merged: SiteSettingsMap = { ...DEFAULT_SETTINGS };
        for (const [k, v] of Object.entries(remote)) {
          if (v !== undefined && v !== null && v.trim() !== "") {
            merged[k] = v;
          }
        }
        return merged;
      });
    } catch {
      // Keep defaults if backend is unreachable
    }
  }, []);

  /** Re-fetches settings and notifies other open browser tabs to refresh immediately. */
  const refreshSettings = useCallback(async () => {
    await loadSettings();
    try {
      localStorage.setItem(SETTINGS_SYNC_KEY, String(Date.now()));
      if (typeof BroadcastChannel !== "undefined") {
        const ch = new BroadcastChannel(SETTINGS_CHANNEL);
        ch.postMessage("updated");
        ch.close();
      }
    } catch {
      // Ignore storage/channel errors in restricted environments
    }
  }, [loadSettings]);

  // Initial fetch + cross-tab listener
  useEffect(() => {
    loadSettings();

    const onStorage = (e: StorageEvent) => {
      if (e.key === SETTINGS_SYNC_KEY) {
        loadSettings();
      }
    };
    window.addEventListener("storage", onStorage);

    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== "undefined") {
      channel = new BroadcastChannel(SETTINGS_CHANNEL);
      channel.onmessage = () => loadSettings();
    }

    return () => {
      window.removeEventListener("storage", onStorage);
      channel?.close();
    };
  }, [loadSettings]);

  // Sync SEO title and meta description whenever settings update
  useEffect(() => {
    if (settings.seo_default_title) {
      document.title = settings.seo_default_title;
    }
    if (settings.seo_default_description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement("meta");
        meta.setAttribute("name", "description");
        document.head.appendChild(meta);
      }
      meta.setAttribute("content", settings.seo_default_description);
    }
  }, [settings.seo_default_title, settings.seo_default_description]);

  return (
    <SiteSettingsContext.Provider value={{ settings, refreshSettings }}>
      {children}
    </SiteSettingsContext.Provider>
  );
};

export function useSiteSettings(): SiteSettingsContextValue {
  const ctx = useContext(SiteSettingsContext);
  if (!ctx) {
    throw new Error(
      "useSiteSettings must be used within a SiteSettingsProvider"
    );
  }
  return ctx;
}
