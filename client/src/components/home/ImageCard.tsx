/**
 * ImageCard Component
 *
 * Displays a single gallery image with hover zoom effect, subtle shadow,
 * Like button + counter, and social Share menu (WhatsApp, Facebook, X, Copy Link).
 */
import React, { useState } from "react";
import { Heart, Share2, Check } from "lucide-react";
import { GalleryImage } from "../../types";
import { cn } from "../../lib/utils";
import { resolveMediaUrl } from "../../services/adminApi";

interface ImageCardProps {
  image: GalleryImage;
  isLiked: boolean;
  onToggleLike: (id: number) => void;
}

export const ImageCard: React.FC<ImageCardProps> = ({
  image,
  isLiked,
  onToggleLike,
}) => {
  const [copied, setCopied] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  /** Share image on social media or copy URL */
  const handleShare = async (platform?: "whatsapp" | "facebook" | "twitter") => {
    const shareUrl = window.location.href;
    const shareText = `Mirá esta creación de Analia Pasteleria: ${image.alt}`;

    if (!platform && navigator.share) {
      try {
        await navigator.share({
          title: "Analia Pasteleria",
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled or unsupported
      }
    }

    if (platform === "whatsapp") {
      window.open(
        `https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`,
        "_blank"
      );
    } else if (platform === "facebook") {
      window.open(
        `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
        "_blank"
      );
    } else if (platform === "twitter") {
      window.open(
        `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`,
        "_blank"
      );
    } else {
      navigator.clipboard?.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
    setShareOpen(false);
  };

  return (
    <article className="group relative overflow-hidden rounded-lg bg-white shadow-md card-hover-lift">
      {/* Image or Video */}
      <div className="aspect-[4/3] overflow-hidden bg-black/5">
        {image.mediaType === "video" ? (
          <video
            src={resolveMediaUrl(image.src)}
            controls
            playsInline
            preload="metadata"
            aria-label={image.alt}
            className="w-full h-full object-cover"
          />
        ) : (
          <img
            src={resolveMediaUrl(image.src)}
            alt={image.alt}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        )}
      </div>

      {/* Bottom Overlay: Like Counter + Share Button */}
      <div className="p-3.5 flex items-center justify-between bg-white border-t border-blush/30">
        <button
          onClick={() => onToggleLike(image.id)}
          aria-label={isLiked ? "Quitar me gusta" : "Me gusta"}
          className="flex items-center gap-1.5 text-sm font-medium text-gray-700 hover:text-rose transition-colors"
        >
          <Heart
            size={18}
            className={cn(
              "transition-transform duration-200 active:scale-125",
              isLiked ? "fill-rose text-rose" : "text-gray-500"
            )}
          />
          <span>{image.likes}</span>
        </button>

        <div className="relative">
          <button
            onClick={() => setShareOpen((prev) => !prev)}
            aria-label="Compartir imagen"
            className="flex items-center gap-1 text-sm text-gray-600 hover:text-rose transition-colors"
          >
            {copied ? <Check size={16} className="text-green-600" /> : <Share2 size={16} />}
            <span>{copied ? "Copiado" : "Compartir"}</span>
          </button>

          {/* Mini Share Popover */}
          {shareOpen && (
            <div className="absolute right-0 bottom-8 z-20 w-40 rounded-lg bg-white shadow-xl border border-blush/40 py-1.5 text-xs">
              <button
                onClick={() => handleShare("whatsapp")}
                className="w-full text-left px-3 py-1.5 hover:bg-pastel-pink text-gray-700"
              >
                WhatsApp
              </button>
              <button
                onClick={() => handleShare("facebook")}
                className="w-full text-left px-3 py-1.5 hover:bg-pastel-pink text-gray-700"
              >
                Facebook
              </button>
              <button
                onClick={() => handleShare("twitter")}
                className="w-full text-left px-3 py-1.5 hover:bg-pastel-pink text-gray-700"
              >
                X (Twitter)
              </button>
              <button
                onClick={() => handleShare()}
                className="w-full text-left px-3 py-1.5 hover:bg-pastel-pink text-gray-700"
              >
                Copiar enlace
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
};
