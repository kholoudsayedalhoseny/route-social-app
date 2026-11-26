import { useCallback, useEffect, useRef, useState } from "react";

/** Tracks the browser's online/offline status. */
export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);
  return isOnline;
}

/** Calls `onVisible` whenever the returned ref's element scrolls into view (infinite scroll). */
export function useInView<T extends Element>(onVisible: () => void, enabled = true) {
  const [element, setElement] = useState<T | null>(null);
  const callbackRef = useRef(onVisible);

  useEffect(() => {
    callbackRef.current = onVisible;
  }, [onVisible]);

  useEffect(() => {
    if (!element || !enabled) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) callbackRef.current();
      },
      { rootMargin: "300px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [element, enabled]);

  // callback ref: works even when the sentinel mounts after the first render
  return setElement;
}

/** Holds a picked image file plus an object-URL preview, revoking old URLs to avoid leaks. */
export function useImageAttachment() {
  const [attachment, setAttachment] = useState<{ file: File; preview: string } | null>(null);
  const previewRef = useRef<string | null>(null);

  const pick = useCallback((file: File | null) => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    const preview = file ? URL.createObjectURL(file) : null;
    previewRef.current = preview;
    setAttachment(file && preview ? { file, preview } : null);
  }, []);

  useEffect(() => () => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
  }, []);

  return { file: attachment?.file ?? null, preview: attachment?.preview ?? null, pick };
}
