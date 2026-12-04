/**
 * ScrollToTop Component
 *
 * Floating button that appears in the bottom-right corner when the user
 * scrolls down (> 300px), allowing smooth return to the top of the page.
 */
import React from "react";
import { ArrowUp } from "lucide-react";
import { useScrollPosition } from "../../hooks/useScrollPosition";

export const ScrollToTop: React.FC = () => {
  const scrollY = useScrollPosition();
  const isVisible = scrollY > 300;

  if (!isVisible) return null;

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Volver arriba"
      className="fixed bottom-6 right-6 z-40 p-3.5 rounded-lg bg-rose text-white shadow-lg btn-hover-pink"
    >
      <ArrowUp size={20} />
    </button>
  );
};
