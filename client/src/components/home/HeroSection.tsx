/**
 * HeroSection Component
 *
 * Full-screen hero section featuring the bakery background video (`pasteleriaAnalia.mp4`),
 * subtle dark overlay, subtitle inviting visitors to sample treats, engaging headline,
 * and a transparent CTA button with white border, white text, and pink shadow on hover
 * that scrolls smoothly to the Gallery section.
 */
import React from "react";
import { Button } from "../ui/button";

export const HeroSection: React.FC = () => {
  const scrollToGallery = () => {
    const galleryEl = document.getElementById("gallery");
    galleryEl?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="hero"
      className="relative h-screen min-h-[600px] w-full overflow-hidden flex items-center justify-center"
    >
      {/* Background Video */}
      <video
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        className="absolute inset-0 w-full h-full object-cover"
        aria-label="Video de tortas y creaciones artesanales de Analia Pasteleria"
      >
        <source src="/videos/pasteleriaAnalia.mp4" type="video/mp4" />
      </video>

      {/* Dark gradient overlay for contrast */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/35 to-black/55" />

      {/* Hero Foreground Content */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 text-center text-white">
        <p className="text-sm sm:text-base uppercase tracking-[0.25em] text-blush font-medium mb-4">
          Descubrí nuestra pastelería artesanal
        </p>

        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-tight mb-6">
          Emociones en un bocado <br className="hidden sm:block" />
          Es una celebración
        </h1>

        <p className="text-base sm:text-lg text-white/90 max-w-2xl mx-auto mb-10 font-light">
          Tortas de autor, cupcakes, tartas y mesas dulces elaboradas con ingredientes
          100% naturales para hacer inolvidable cada momento especial.
        </p>

        {/* Transparent CTA button with white border, white text & pink hover shadow */}
        <Button
          variant="hero"
          size="lg"
          onClick={scrollToGallery}
          className="text-base tracking-wide px-10 py-6"
        >
          Ver Galería
        </Button>
      </div>
    </section>
  );
};
