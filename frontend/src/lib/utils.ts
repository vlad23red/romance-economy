import { type ClassValue } from "clsx";
import clsx from "clsx";
import { twMerge } from "tailwind-merge";

/** Склейка классов с учётом tailwind-приоритетов */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
