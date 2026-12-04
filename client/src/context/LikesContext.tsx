/**
 * Likes & Gallery Context
 *
 * Manages gallery images, user-uploaded creations (in-session / localStorage),
 * and per-image like state with backend synchronization + localStorage fallback.
 */
import React, { createContext, useContext, useEffect, useState } from "react";
import { FALLBACK_GALLERY } from "../data/placeholders";
import { fetchGalleryImages, toggleImageLike } from "../services/api";
import { GalleryCategory, GalleryImage } from "../types";

interface LikesContextType {
  images: GalleryImage[];
  likedIds: number[];
  loading: boolean;
  toggleLike: (imageId: number) => Promise<void>;
  addUserImage: (image: { src: string; alt: string; category: GalleryCategory }) => void;
}

const LikesContext = createContext<LikesContextType | undefined>(undefined);

const LIKED_STORAGE_KEY = "analia_pasteleria_likes";

export const LikesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);

  const [likedIds, setLikedIds] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem(LIKED_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Fetch gallery images from backend API on mount
  useEffect(() => {
    let active = true;
    fetchGalleryImages()
      .then((data) => {
        if (active) {
          setImages(data);
        }
      })
      .catch(() => {
        // Fallback to local placeholder gallery if backend is offline
        if (active) {
          setImages(FALLBACK_GALLERY);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Persist user's liked image IDs in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(LIKED_STORAGE_KEY, JSON.stringify(likedIds));
    } catch {
      // Ignore storage errors
    }
  }, [likedIds]);

  /** Toggle like on a gallery image (optimistic UI + backend sync) */
  const toggleLike = async (imageId: number) => {
    const alreadyLiked = likedIds.includes(imageId);
    const action = alreadyLiked ? "unlike" : "like";

    // Optimistic update
    setLikedIds((prev) =>
      alreadyLiked ? prev.filter((id) => id !== imageId) : [...prev, imageId]
    );
    setImages((prev) =>
      prev.map((img) =>
        img.id === imageId
          ? {
              ...img,
              likes: alreadyLiked ? Math.max(0, img.likes - 1) : img.likes + 1,
            }
          : img
      )
    );

    try {
      const res = await toggleImageLike(imageId, action);
      setImages((prev) =>
        prev.map((img) => (img.id === imageId ? { ...img, likes: res.likes } : img))
      );
    } catch {
      // Keep optimistic state if backend is unreachable or image is user-uploaded
    }
  };

  /** Allow users to upload/share their own creation image into the gallery */
  const addUserImage = (newImg: {
    src: string;
    alt: string;
    category: GalleryCategory;
  }) => {
    const created: GalleryImage = {
      id: Date.now(),
      src: newImg.src,
      alt: newImg.alt,
      category: newImg.category,
      likes: 1,
    };
    setImages((prev) => [created, ...prev]);
    setLikedIds((prev) => [...prev, created.id]);
  };

  return (
    <LikesContext.Provider
      value={{ images, likedIds, loading, toggleLike, addUserImage }}
    >
      {children}
    </LikesContext.Provider>
  );
};

/** Hook to consume LikesContext */
export function useLikes(): LikesContextType {
  const ctx = useContext(LikesContext);
  if (!ctx) {
    throw new Error("useLikes must be used within a LikesProvider");
  }
  return ctx;
}
