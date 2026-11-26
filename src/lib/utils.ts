import { clsx, type ClassValue } from "clsx";
import { isAxiosError } from "axios";
import type { LikeRef } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function getErrorMessage(error: unknown, fallback = "Something went wrong, please try again.") {
  if (isAxiosError(error)) {
    if (!error.response) return "Network error — check your internet connection.";
    const data = error.response.data as { message?: string; error?: string; errors?: unknown } | undefined;
    if (Array.isArray(data?.errors) && data.errors.length) {
      const first = data.errors[0] as unknown;
      if (typeof first === "string") return first;
      if (first && typeof first === "object" && "msg" in first) return String((first as { msg: unknown }).msg);
    }
    return data?.message ?? data?.error ?? fallback;
  }
  if (error instanceof Error) return error.message;
  return fallback;
}

export function timeAgo(date: string | number | Date) {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (Number.isNaN(seconds)) return "";
  if (seconds < 60) return "just now";
  const units: [number, string][] = [
    [60 * 60 * 24 * 365, "y"],
    [60 * 60 * 24 * 30, "mo"],
    [60 * 60 * 24 * 7, "w"],
    [60 * 60 * 24, "d"],
    [60 * 60, "h"],
    [60, "m"],
  ];
  for (const [unitSeconds, label] of units) {
    if (seconds >= unitSeconds) return `${Math.floor(seconds / unitSeconds)}${label} ago`;
  }
  return "just now";
}

export function formatDate(date?: string) {
  if (!date) return "—";
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

export function likeId(like: LikeRef) {
  return typeof like === "string" ? like : like?._id;
}

export function hasLiked(likes: LikeRef[] | undefined, userId?: string) {
  if (!userId || !likes) return false;
  return likes.some((like) => likeId(like) === userId);
}

export function initials(name?: string) {
  if (!name) return "?";
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

const MAX_IMAGE_SIZE_MB = 4;
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export function validateImage(file: File) {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) return "Only JPG, PNG, WEBP or GIF images are allowed";
  if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) return `Image must be smaller than ${MAX_IMAGE_SIZE_MB}MB`;
  return null;
}
