import { useState, useEffect } from "react";
export function useStored<T>(
  name: string,
  fallback: T,
): [T, (next: T) => void] {
  const key = "soundatlas:" + name;
  const [value, set] = useState<T>(() => {
    try {
      return JSON.parse(localStorage.getItem(key) || "null") ?? fallback;
    } catch {
      return fallback;
    }
  });
  return [
    value,
    (next) => {
      set(next);
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        window.dispatchEvent(new Event("storagefailure"));
      }
    },
  ];
}
export function useLoad<T>(key: string, load: () => Promise<T>) {
  const [result, set] = useState<{ key: string; data?: T; error?: boolean }>({
    key: "",
  });
  const [attempt, retry] = useState(0);
  useEffect(() => {
    let active = true;
    if (key) {
      set({ key });
      load()
        .then((data) => {
          if (active) set({ key, data });
        })
        .catch(() => {
          if (active) set({ key, error: true });
        });
    }
    return () => {
      active = false;
    };
  }, [key, attempt]);
  return {
    ...(key === result.key ? result : {}),
    retry: () => retry(attempt + 1),
  };
}
