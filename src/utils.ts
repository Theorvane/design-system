import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Compose conditional classes and resolve Tailwind utility conflicts. */
export function cn(...values: ClassValue[]): string {
  return twMerge(clsx(values));
}
