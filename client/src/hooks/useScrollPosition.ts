/**
 * Custom Hook: useScrollPosition
 *
 * Tracks vertical window scroll position (`window.scrollY`) so components
 * like Navbar (transparent -> solid white) and ScrollToTop can react smoothly.
 */
import { useEffect, useState } from "react";

export function useScrollPosition(): number {
  const [scrollY, setScrollY] = useState<number>(0);

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return scrollY;
}
