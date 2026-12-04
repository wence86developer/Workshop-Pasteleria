/**
 * Custom Hook: useScrollReveal
 *
 * Animates elements as they enter the viewport (e.g., titles sliding from left,
 * cards fading up from bottom) using per-element IntersectionObserver + CSS
 * transitions so SPA route transitions never collide on a shared global store.
 */
import { useEffect, useRef } from "react";

function getInitialTransform(origin: string, distance: string): string {
  switch (origin) {
    case "left":
      return `translate3d(-${distance}, 0, 0)`;
    case "right":
      return `translate3d(${distance}, 0, 0)`;
    case "top":
      return `translate3d(0, -${distance}, 0)`;
    case "bottom":
    default:
      return `translate3d(0, ${distance}, 0)`;
  }
}

export function useScrollReveal<T extends HTMLElement = HTMLDivElement>(
  options: scrollReveal.ScrollRevealObjectOptions = {}
) {
  const elementRef = useRef<T | null>(null);

  useEffect(() => {
    const node = elementRef.current;
    if (!node || typeof window === "undefined") return;

    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion || typeof IntersectionObserver === "undefined") {
      node.style.opacity = "1";
      node.style.transform = "none";
      return;
    }

    const distance = options.distance ?? "40px";
    const duration = options.duration ?? 800;
    const delay = options.delay ?? 0;
    const easing = options.easing ?? "cubic-bezier(0.25, 0.46, 0.45, 0.94)";
    const origin = options.origin ?? "bottom";
    const reset = options.reset ?? false;
    const threshold = Math.max(0, Math.min(1, options.viewFactor ?? 0.15));

    const initialTransform = getInitialTransform(origin, distance);
    const transitionValue = `opacity ${duration}ms ${easing} ${delay}ms, transform ${duration}ms ${easing} ${delay}ms`;

    node.style.opacity = "0";
    node.style.transform = initialTransform;
    node.style.willChange = "opacity, transform";

    let rafId: number | null = null;

    const revealNode = () => {
      node.style.transition = transitionValue;
      node.style.opacity = "1";
      node.style.transform = "translate3d(0, 0, 0)";
    };

    const hideNode = () => {
      node.style.transition = "none";
      node.style.opacity = "0";
      node.style.transform = initialTransform;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            rafId = window.requestAnimationFrame(revealNode);
            if (!reset) {
              observer.unobserve(node);
            }
          } else if (reset) {
            hideNode();
          }
        });
      },
      { threshold }
    );

    observer.observe(node);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      observer.disconnect();
      node.style.willChange = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return elementRef;
}
