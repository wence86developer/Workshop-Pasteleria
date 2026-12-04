/**
 * SettingsPage (/admin/settings)
 *
 * Manages global text configuration stored in SQLite `SiteSetting`:
 * bakery name, chef name, contact info, address, hours, Google Maps embed, and default SEO text.
 */
import React, { useEffect, useState } from "react";
import { Save } from "lucide-react";
import {
  fetchAdminSettings,
  saveAdminSettings,
} from "../../services/adminApi";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Textarea } from "../../components/ui/textarea";

const SETTING_FIELDS = [
  { key: "bakery_name", label: "Nombre de la Pastelería", group: "general" },
  { key: "chef_name", label: "Nombre de la Chef", group: "general" },
  { key: "email", label: "Email de Contacto", group: "contact" },
  { key: "phone", label: "Teléfono Visible", group: "contact" },
  { key: "whatsapp_number", label: "Número WhatsApp (con código país)", group: "contact" },
  { key: "address", label: "Dirección", group: "contact" },
  { key: "hours", label: "Horarios de Atención", group: "contact" },
  { key: "map_embed_url", label: "URL Embed Google Maps", group: "contact" },
  { key: "seo_default_title", label: "Título SEO por defecto", group: "seo" },
  { key: "seo_default_description", label: "Descripción SEO por defecto", group: "seo", multiline: true },
];

export const SettingsPage: React.FC = () => {
  const [values, setValues] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  // Load existing key-value settings from SQLite on mount
  useEffect(() => {
    fetchAdminSettings().then((rows) => {
      const m: Record<string, string> = {};
      rows.forEach((r) => (m[r.key] = r.value));
      setValues(m);
    });
  }, []);

  /** Bulk-upserts all site text & SEO settings via `PUT /api/settings`. */
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveAdminSettings(
      SETTING_FIELDS.map((f) => ({
        key: f.key,
        value: values[f.key] || "",
        group: f.group,
      }))
    );
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Configuración del Sitio
          </h1>
          <p className="text-sm text-gray-500">
            Datos generales, contacto, mapa y configuración SEO global.
          </p>
        </div>
        <Button type="submit" className="gap-2">
          <Save size={16} />
          Guardar Todo
        </Button>
      </div>

      {saved && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
          Configuración guardada correctamente en SQLite.
        </div>
      )}

      <div className="bg-white p-6 rounded-xl border border-blush/40 shadow-sm space-y-4">
        {SETTING_FIELDS.map((f) => (
          <div key={f.key}>
            <Label>{f.label}</Label>
            {f.multiline ? (
              <Textarea
                value={values[f.key] || ""}
                onChange={(e) =>
                  setValues({ ...values, [f.key]: e.target.value })
                }
                className="mt-1"
              />
            ) : (
              <Input
                value={values[f.key] || ""}
                onChange={(e) =>
                  setValues({ ...values, [f.key]: e.target.value })
                }
                className="mt-1"
              />
            )}
          </div>
        ))}
      </div>
    </form>
  );
};
