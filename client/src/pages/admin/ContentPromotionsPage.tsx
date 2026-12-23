/**
 * ContentPromotionsPage (/admin/content)
 *
 * Allows administrators and editors to:
 * - Manage Home Page promotional slider banners (title, subtitle, image, link, active toggle).
 * - Edit institutional texts (Hero & About Us), opening hours, and store address stored in SQLite.
 */
import React, { useEffect, useState } from "react";
import { Plus, Trash2, Save, Image as ImageIcon, Pencil } from "lucide-react";
import { useSiteSettings } from "../../context/SiteSettingsContext";
import {
  createPromotion,
  deletePromotion,
  fetchAdminSettings,
  fetchPromotions,
  resolveMediaUrl,
  saveAdminSettings,
  updatePromotion,
} from "../../services/adminApi";
import { PromotionBanner } from "../../types";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Textarea } from "../../components/ui/textarea";
import { MediaPickerModal } from "../../components/admin/MediaPickerModal";

export const ContentPromotionsPage: React.FC = () => {
  const { refreshSettings } = useSiteSettings();
  const [banners, setBanners] = useState<PromotionBanner[]>([]);
  const [settingsMap, setSettingsMap] = useState<Record<string, string>>({});
  const [savedMsg, setSavedMsg] = useState("");

  const [bannerModal, setBannerModal] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<PromotionBanner | null>(
    null
  );
  const [bTitle, setBTitle] = useState("");
  const [bSubtitle, setBSubtitle] = useState("");
  const [bImage, setBImage] = useState("");
  const [bLink, setBLink] = useState("/shop");
  const [bButton, setBButton] = useState("Ver más");
  const [bActive, setBActive] = useState(true);

  /** Fetches both promotional banners and site-wide text settings from SQLite. */
  const load = () => {
    fetchPromotions().then(setBanners);
    fetchAdminSettings().then((rows) => {
      const m: Record<string, string> = {};
      rows.forEach((r) => (m[r.key] = r.value));
      setSettingsMap(m);
    });
  };

  useEffect(() => {
    load();
  }, []);

  /** Persists edited institutional texts, address, and opening hours via `PUT /api/settings`. */
  const handleSaveTexts = async (e: React.FormEvent) => {
    e.preventDefault();
    const keys = [
      { key: "hero_eyebrow", group: "content" },
      { key: "hero_title", group: "content" },
      { key: "hero_subtitle", group: "content" },
      { key: "about_title", group: "content" },
      { key: "about_text_1", group: "content" },
      { key: "about_text_2", group: "content" },
      { key: "address", group: "contact" },
      { key: "hours", group: "contact" },
    ];
    await saveAdminSettings(
      keys.map((k) => ({
        key: k.key,
        value: settingsMap[k.key] || "",
        group: k.group,
      }))
    );
    await refreshSettings();
    setSavedMsg("Textos institucionales guardados.");
    setTimeout(() => setSavedMsg(""), 3000);
  };

  /** Opens the promotion modal with empty fields to create a new banner. */
  const openNewBanner = () => {
    setEditingBanner(null);
    setBTitle("");
    setBSubtitle("");
    setBImage("");
    setBLink("/shop");
    setBButton("Ver más");
    setBActive(true);
    setBannerModal(true);
  };

  /** Opens the promotion modal pre-populated with an existing banner's text and image URL. */
  const openEditBanner = (b: PromotionBanner) => {
    setEditingBanner(b);
    setBTitle(b.title);
    setBSubtitle(b.subtitle);
    setBImage(b.imageUrl);
    setBLink(b.linkUrl);
    setBButton(b.buttonText);
    setBActive(b.isActive);
    setBannerModal(true);
  };

  /** Creates or updates a promotional banner (text + image) in SQLite. */
  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: bTitle,
      subtitle: bSubtitle,
      imageUrl: bImage,
      linkUrl: bLink,
      buttonText: bButton,
      isActive: bActive,
    };
    if (editingBanner) {
      await updatePromotion(editingBanner.id, payload);
    } else {
      await createPromotion(payload);
    }
    setBannerModal(false);
    load();
  };

  /** Deletes a promotional banner after user confirmation. */
  const handleDeleteBanner = async (id: number) => {
    if (!window.confirm("¿Eliminar esta promoción?")) return;
    await deletePromotion(id);
    load();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Contenido, Horarios y Promociones
        </h1>
        <p className="text-sm text-gray-500">
          Editá los textos institucionales, horarios, ubicación y el slider de
          promociones de la página principal.
        </p>
      </div>

      {/* Promotions / Slider */}
      <div className="bg-white p-6 rounded-xl border border-blush/40 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-gray-900">
            Slider de Promociones (Home)
          </h2>
          <Button size="sm" onClick={openNewBanner} className="gap-1.5">
            <Plus size={15} />
            Nueva Promoción
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {banners.map((b) => (
            <div
              key={b.id}
              className="border border-blush/40 rounded-xl overflow-hidden flex flex-col sm:flex-row bg-pastel-pink/15"
            >
              <img
                src={resolveMediaUrl(b.imageUrl)}
                alt={b.title}
                className="w-full sm:w-36 h-36 object-cover shrink-0"
              />
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold text-sm text-gray-900">
                      {b.title}
                    </h3>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                        b.isActive
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {b.isActive ? "Activa" : "Inactiva"}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                    {b.subtitle}
                  </p>
                </div>
                <div className="flex justify-end gap-2 mt-3">
                  <button
                    onClick={() => openEditBanner(b)}
                    className="p-1.5 rounded-lg text-gray-600 hover:bg-white hover:text-rose"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => handleDeleteBanner(b.id)}
                    className="p-1.5 rounded-lg text-gray-600 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Institutional Texts, Schedules, Location */}
      <form
        onSubmit={handleSaveTexts}
        className="bg-white p-6 rounded-xl border border-blush/40 shadow-sm space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-gray-900">
            Textos Institucionales, Horarios y Ubicación
          </h2>
          <Button type="submit" size="sm" className="gap-1.5">
            <Save size={15} />
            Guardar Cambios
          </Button>
        </div>

        {savedMsg && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
            {savedMsg}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label>Subtítulo superior (Hero)</Label>
            <Input
              value={settingsMap.hero_eyebrow || ""}
              onChange={(e) =>
                setSettingsMap({ ...settingsMap, hero_eyebrow: e.target.value })
              }
              className="mt-1"
            />
          </div>
          <div>
            <Label>Título principal (Hero)</Label>
            <Input
              value={settingsMap.hero_title || ""}
              onChange={(e) =>
                setSettingsMap({ ...settingsMap, hero_title: e.target.value })
              }
              className="mt-1"
            />
          </div>
        </div>

        <div>
          <Label>Descripción del Hero</Label>
          <Textarea
            value={settingsMap.hero_subtitle || ""}
            onChange={(e) =>
              setSettingsMap({ ...settingsMap, hero_subtitle: e.target.value })
            }
            className="mt-1"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label>Título sección Nosotros</Label>
            <Input
              value={settingsMap.about_title || ""}
              onChange={(e) =>
                setSettingsMap({ ...settingsMap, about_title: e.target.value })
              }
              className="mt-1"
            />
          </div>
          <div>
            <Label>Horarios de Atención</Label>
            <Input
              value={settingsMap.hours || ""}
              onChange={(e) =>
                setSettingsMap({ ...settingsMap, hours: e.target.value })
              }
              className="mt-1"
            />
          </div>
        </div>

        <div>
          <Label>Dirección del Local</Label>
          <Input
            value={settingsMap.address || ""}
            onChange={(e) =>
              setSettingsMap({ ...settingsMap, address: e.target.value })
            }
            className="mt-1"
          />
        </div>

        <div>
          <Label>Historia / Nosotros (Párrafo 1)</Label>
          <Textarea
            value={settingsMap.about_text_1 || ""}
            onChange={(e) =>
              setSettingsMap({ ...settingsMap, about_text_1: e.target.value })
            }
            className="mt-1"
          />
        </div>

        <div>
          <Label>Historia / Nosotros (Párrafo 2)</Label>
          <Textarea
            value={settingsMap.about_text_2 || ""}
            onChange={(e) =>
              setSettingsMap({ ...settingsMap, about_text_2: e.target.value })
            }
            className="mt-1"
          />
        </div>
      </form>

      {/* Banner Modal */}
      {bannerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl">
            <h2 className="text-lg font-bold text-gray-900 mb-4">
              {editingBanner ? "Editar Promoción" : "Nueva Promoción"}
            </h2>
            <form onSubmit={handleSaveBanner} className="space-y-4">
              <div>
                <Label>Título</Label>
                <Input
                  value={bTitle}
                  onChange={(e) => setBTitle(e.target.value)}
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Subtítulo / Detalle</Label>
                <Textarea
                  value={bSubtitle}
                  onChange={(e) => setBSubtitle(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Imagen</Label>
                <div className="flex gap-2 mt-1">
                  <Input
                    value={bImage}
                    onChange={(e) => setBImage(e.target.value)}
                    required
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setMediaOpen(true)}
                  >
                    <ImageIcon size={16} />
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Texto del botón</Label>
                  <Input
                    value={bButton}
                    onChange={(e) => setBButton(e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Enlace</Label>
                  <Input
                    value={bLink}
                    onChange={(e) => setBLink(e.target.value)}
                    className="mt-1"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={bActive}
                  onChange={(e) => setBActive(e.target.checked)}
                />
                Promoción activa en el sitio
              </label>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setBannerModal(false)}
                >
                  Cancelar
                </Button>
                <Button type="submit">Guardar</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <MediaPickerModal
        open={mediaOpen}
        onClose={() => setMediaOpen(false)}
        onSelect={(url) => setBImage(url)}
      />
    </div>
  );
};
