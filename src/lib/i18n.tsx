import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { en } from "./dict.en";
import { ru } from "./dict.ru";

/* ============================================================
   i18n: English is the STARTING language; Russian one click away.
   No dependencies, no routing — a dictionary and a context.
   ============================================================ */

export type Lang = "en" | "ru";

const LS_KEY = "mysli.lang";

/** значение словаря: строка или шаблонная функция */
export type DictValue = string | ((...args: any[]) => string);

const DICTS: Record<Lang, Record<string, DictValue>> = { en, ru } as unknown as Record<Lang, Record<string, DictValue>>;

function readStored(): Lang | null {
  try {
    const v = localStorage.getItem(LS_KEY);
    if (v === "en" || v === "ru") return v;
  } catch {
    /* private mode */
  }
  return null;
}

interface I18nCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  /** t("key") or t("key", arg1, arg2) for template functions */
  t: (key: string, ...args: unknown[]) => string;
  /** localised long date: 4 December 2025 / 4 декабря 2025 г. */
  fd: (iso: string) => string;
  /** localised thousands: 10,000 / 10 000 */
  fn: (n: number) => string;
}

const Ctx = createContext<I18nCtx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => readStored() ?? "en");

  useEffect(() => {
    document.documentElement.lang = lang === "ru" ? "ru" : "en";
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem(LS_KEY, l);
    } catch {
      /* private mode */
    }
  }, []);

  const value = useMemo<I18nCtx>(() => {
    const dict = DICTS[lang];
    const t = (key: string, ...args: unknown[]): string => {
      const v: DictValue | undefined = (dict as Record<string, DictValue>)[key] ?? (en as Record<string, DictValue>)[key];
      if (typeof v === "function") return v(...args);
      if (typeof v === "string") return v;
      return key; // visible safety net — must never happen, key parity is type-checked
    };
    const locale = lang === "ru" ? "ru-RU" : "en-GB";
    const fd = (iso: string) => new Date(iso).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" });
    const fn = (n: number) => n.toLocaleString(lang === "ru" ? "ru-RU" : "en-US");
    return { lang, setLang, t, fd, fn };
  }, [lang, setLang]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useT(): I18nCtx {
  const v = useContext(Ctx);
  if (!v) throw new Error("useT outside I18nProvider");
  return v;
}
