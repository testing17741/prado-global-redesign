import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { defaultContent, type Content } from "../data/site";

type Ctx = {
  content: Content;
  loading: boolean;
  saveContent: (c: Content) => Promise<boolean>;
  refresh: () => Promise<void>;
};

const ContentContext = createContext<Ctx>({
  content: defaultContent,
  loading: false,
  saveContent: async () => false,
  refresh: async () => {},
});

function merge(base: any, override: any): any {
  if (override === null || override === undefined) return base;
  if (Array.isArray(base) || Array.isArray(override)) return override ?? base;
  if (typeof base === "object" && typeof override === "object") {
    const out: any = { ...base };
    for (const k of Object.keys(override)) out[k] = merge(base[k], override[k]);
    return out;
  }
  return override;
}

export function ContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<Content>(defaultContent);
  const [loading, setLoading] = useState(true);

  async function refresh() {
    try {
      const res = await fetch("/api/content");
      if (res.ok) {
        const data = (await res.json()) as any;
        setContent(merge(defaultContent, data));
      }
    } catch {
      /* bundled defaults remain */
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { refresh(); }, []);

  async function saveContent(next: Content) {
    try {
      const res = await fetch("/api/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
        credentials: "same-origin",
      });
      const ok = res.ok;
      if (ok || import.meta.env.DEV) setContent(next);
      return ok;
    } catch {
      return false;
    }
  }

  return (
    <ContentContext.Provider value={{ content, loading, saveContent, refresh }}>
      {children}
    </ContentContext.Provider>
  );
}

export function useContent() {
  return useContext(ContentContext);
}
