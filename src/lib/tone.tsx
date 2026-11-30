import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

/* ============================================================
   Tone of the day.
   The library shifts its light with the local time of day:
   dawn → day → dusk → night. Chosen over scroll-linked or
   session-length shifts because it is FELT but never SEEN:
   nothing moves while you read, yet the room always matches
   the hour outside the window. Changes crossfade over ~1.4s.
   ============================================================ */

export type Tone = "dawn" | "day" | "dusk" | "night";
export type ToneMode = "auto" | Tone;

const LS_KEY = "mysli.tone";

export function toneAtHour(h: number): Tone {
  if (h >= 5 && h < 11) return "dawn";
  if (h >= 11 && h < 17) return "day";
  if (h >= 17 && h < 21) return "dusk";
  return "night";
}

function readStored(): ToneMode {
  try {
    const v = localStorage.getItem(LS_KEY);
    if (v === "auto" || v === "dawn" || v === "day" || v === "dusk" || v === "night") return v;
  } catch {
    /* private mode */
  }
  return "auto";
}

interface ToneCtx {
  mode: ToneMode;
  setMode: (m: ToneMode) => void;
  /** the tone currently painted on the screen */
  effective: Tone;
}

const Ctx = createContext<ToneCtx | null>(null);

function applyTone(tone: Tone) {
  const html = document.documentElement;
  if (html.dataset.tone !== tone) {
    // мягкий кроссфейд: включаем глобальный transition на ~1.4с и снимаем
    html.classList.add("tone-fade");
    html.dataset.tone = tone;
    window.setTimeout(() => html.classList.remove("tone-fade"), 1400);
  }
}

export function ToneProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ToneMode>(() => readStored());
  const [autoTone, setAutoTone] = useState<Tone>(() => toneAtHour(new Date().getHours()));

  const setMode = useCallback((m: ToneMode) => {
    setModeState(m);
    try {
      localStorage.setItem(LS_KEY, m);
    } catch {
      /* private mode */
    }
  }, []);

  // в авто-режиме проверяем часы каждую минуту — смена тона происходит сама
  useEffect(() => {
    if (mode !== "auto") return;
    const tick = () => setAutoTone(toneAtHour(new Date().getHours()));
    tick();
    const id = window.setInterval(tick, 60_000);
    return () => window.clearInterval(id);
  }, [mode]);

  const effective: Tone = mode === "auto" ? autoTone : mode;

  useEffect(() => {
    applyTone(effective);
  }, [effective]);

  const value = useMemo(() => ({ mode, setMode, effective }), [mode, setMode, effective]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useTone(): ToneCtx {
  const v = useContext(Ctx);
  if (!v) throw new Error("useTone outside ToneProvider");
  return v;
}
