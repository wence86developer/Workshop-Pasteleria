/**
 * AboutSection Component
 *
 * Presents the story of Analia Pasteleria and its chef, emphasizing
 * artisanal craftsmanship and 100% natural ingredients.
 */
import React from "react";
import { Sparkles, Leaf, Award } from "lucide-react";
import { BAKERY_INFO } from "../../data/placeholders";
import { useScrollReveal } from "../../hooks/useScrollReveal";

export const AboutSection: React.FC = () => {
  const titleRef = useScrollReveal<HTMLHeadingElement>({
    origin: "left",
    distance: "70px",
  });
  const textRef = useScrollReveal<HTMLDivElement>({
    origin: "left",
    distance: "40px",
    delay: 150,
  });

  return (
    <section id="about" className="py-20 bg-pastel-pink">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Story & Natural Ingredients */}
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-gold-dark font-semibold mb-2">
              Conoceme un poco
            </p>
            <h2
              ref={titleRef}
              className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6"
            >
              Emociones en un bocado
            </h2>

            <div ref={textRef} className="space-y-4 text-gray-700 leading-relaxed">
              <p>
                En <strong>Analia Pasteleria</strong>, creemos que cada celebración merece
                un dulce inolvidable. Fundada por la chef pastelera <strong>Analía</strong>,
                nuestra cocina combina técnicas clásicas de la pastelería francesa con la
                calidez de las recetas familiares.
              </p>
              <p>
                Trabajamos exclusivamente con materias primas nobles, ingredientes naturales y productos de estación. 
                Respetamos los tiempos lentos de cada proceso artesanal para lograr texturas sutiles, 
                aromas puros y combinaciones equilibradas. 
                Cada creación nace con un propósito claro transformar ingredientes puros y nobles en una experiencia capaz de detener el tiempo y el disfrute genuino.
              </p>
              <p>
                Abrí la puerta a sabores reales y descubrí una nueva forma de disfrutar lo dulce.
              </p>

              {/* Highlight Pillars */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
                <div className="p-4 rounded-lg bg-white shadow-sm border border-blush/40">
                  <Leaf className="text-rose mb-2" size={20} />
                  <h3 className="text-sm font-semibold text-gray-900">Origen Natural</h3>
                  <p className="text-xs text-gray-500 mt-1">
                    Ingredientes reales, sin conservantes ni premezclados.
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-white shadow-sm border border-blush/40">
                  <Sparkles className="text-gold mb-2" size={20} />
                  <h3 className="text-sm font-semibold text-gray-900">Diseño Único</h3>
                  <p className="text-xs text-gray-500 mt-1">
                    Creaciones personalizadas para cada evento.
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-white shadow-sm border border-blush/40">
                  <Award className="text-rose mb-2" size={20} />
                  <h3 className="text-sm font-semibold text-gray-900">Hecho en el Día</h3>
                  <p className="text-xs text-gray-500 mt-1">
                    Horneado fresco cada mañana.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Chef & Kitchen Photo */}
          <div className="relative">
            <div className="overflow-hidden rounded-lg shadow-xl border-4 border-white group">
              <img
                src={BAKERY_INFO.chefImage}
                alt="Chef Analía preparando pastelería artesanal"
                loading="lazy"
                className="w-full h-[420px] object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="hidden sm:block absolute -bottom-5 -left-5 bg-white px-6 py-4 rounded-lg shadow-lg border border-blush/40">
              <p className="text-xs uppercase tracking-widest text-gold-dark font-semibold">
                Chef Pastelera
              </p>
              <p className="text-lg font-bold text-gray-900">Analia Guzmán</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
