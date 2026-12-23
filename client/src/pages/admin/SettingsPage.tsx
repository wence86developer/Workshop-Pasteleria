/**
 * SettingsPage (/admin/settings)
 *
 * Manages:
 * 1. Authenticated user's own password update (`PUT /api/auth/password`),
 *    accessible after normal login or 6-digit email recovery code verification.
 * 2. Global text configuration stored in SQLite `SiteSetting` (admin/editor only):
 *    bakery name, chef name, contact info, address, hours, Google Maps embed, and default SEO text.
 */
import React, { useEffect, useState } from "react";
import { KeyRound, Save } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useSiteSettings } from "../../context/SiteSettingsContext";
import {
  fetchAdminSettings,
  saveAdminSettings,
  updateOwnPassword,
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
  {
    key: "delivery_enabled",
    label: "Envío a Domicilio Activo (true / false)",
    group: "contact",
  },
  {
    key: "delivery_hours_start",
    label: "Horario Inicio Envío (HH:MM)",
    group: "contact",
  },
  {
    key: "delivery_hours_end",
    label: "Horario Fin Envío (HH:MM)",
    group: "contact",
  },
  { key: "map_embed_url", label: "URL Embed Google Maps", group: "contact" },
  { key: "seo_default_title", label: "Título SEO por defecto", group: "seo" },
  { key: "seo_default_description", label: "Descripción SEO por defecto", group: "seo", multiline: true },
];

export const SettingsPage: React.FC = () => {
  const { hasRole } = useAuth();
  const { refreshSettings } = useSiteSettings();
  const canEditSiteSettings = hasRole("admin", "editor");

  const [values, setValues] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  // Password update state
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMsg, setPasswordMsg] = useState("");
  const [passwordErr, setPasswordErr] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  // Load existing key-value settings from SQLite on mount (for admin/editor)
  useEffect(() => {
    if (!canEditSiteSettings) return;
    fetchAdminSettings().then((rows) => {
      const m: Record<string, string> = {};
      rows.forEach((r) => (m[r.key] = r.value));
      setValues(m);
    });
  }, [canEditSiteSettings]);

  /** Updates the logged-in user's password via `PUT /api/auth/password`. */
  const handlePasswordSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMsg("");
    setPasswordErr("");

    if (newPassword.length < 6) {
      setPasswordErr("La contraseña debe tener al menos 6 caracteres.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordErr("Las contraseñas no coinciden.");
      return;
    }

    setSavingPassword(true);
    try {
      const res = await updateOwnPassword(newPassword);
      setPasswordMsg(res.message);
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: unknown) {
      setPasswordErr(
        (err as { response?: { data?: { error?: string } } })?.response?.data
          ?.error || "No se pudo actualizar la contraseña."
      );
    } finally {
      setSavingPassword(false);
    }
  };

  /** Bulk-upserts all site text & SEO settings via `PUT /api/settings` and refreshes live site state. */
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveAdminSettings(
      SETTING_FIELDS.map((f) => ({
        key: f.key,
        value: values[f.key] || "",
        group: f.group,
      }))
    );
    await refreshSettings();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Configuración del Sitio
        </h1>
        <p className="text-sm text-gray-500">
          Actualizá tu contraseña de acceso o configurá los datos generales del sitio.
        </p>
      </div>

      {/* Password Update Section (available to all authenticated roles, including recovery sessions) */}
      <form
        onSubmit={handlePasswordSave}
        className="bg-white p-6 rounded-xl border border-blush/40 shadow-sm space-y-4"
      >
        <div className="flex items-center gap-2 border-b border-blush/30 pb-3">
          <KeyRound size={18} className="text-rose" />
          <h2 className="text-base font-semibold text-gray-900">
            Seguridad y Contraseña
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="new-password">Nueva contraseña</Label>
            <Input
              id="new-password"
              type="password"
              placeholder="Mínimo 6 caracteres"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="confirm-password">Confirmar nueva contraseña</Label>
            <Input
              id="confirm-password"
              type="password"
              placeholder="Repetí la contraseña"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="mt-1"
            />
          </div>
        </div>

        {passwordErr && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
            {passwordErr}
          </div>
        )}
        {passwordMsg && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
            {passwordMsg}
          </div>
        )}

        <div className="flex justify-end">
          <Button type="submit" disabled={savingPassword} className="gap-2">
            <Save size={16} />
            {savingPassword ? "Guardando..." : "Actualizar Contraseña"}
          </Button>
        </div>
      </form>

      {/* Global Site Settings (Admin & Editor only) */}
      {canEditSiteSettings && (
        <form onSubmit={handleSave} className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Datos Generales, Contacto y SEO
            </h2>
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
      )}
    </div>
  );
};
