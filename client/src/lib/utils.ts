/**
 * Classname utility helper (shadcn/ui standard)
 * Combines clsx and tailwind-merge to safely merge conditional Tailwind classes.
 */
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
