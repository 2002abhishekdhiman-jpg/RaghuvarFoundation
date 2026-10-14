import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** shadcn-style class merger — conflicting Tailwind utilities resolve hote hain. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
