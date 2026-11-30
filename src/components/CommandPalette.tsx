import { useEffect, useMemo, useRef, useState } from "react";
import { useStore, sectionOf } from "../store";
import { useT } from "../lib/i18n";
import { useTone, type ToneMode } from "../lib/tone";
import { CommandIcon, CornerDownIcon, QuillIcon, BookIcon, UserIcon, SearchIcon, BranchIcon, GlobeIcon, ClockIcon } from "./Icons";

/**
 * Командная палитра (⌘K / Ctrl+K) — как в Linear и Raycast.
 * Быстрый поиск по фонду, действия и переключение тона суток.
 */

const EVENT = "library:palette";

export function openPalette() {
  window.dispatchEvent(new CustomEvent(EVENT));
}

type Row =
  | { kind: "action"; id: string; label: string; hint: string; icon: React.ReactNode; run: () => void }
  | { kind: "book"; id: string; label: string; hint: string; color: string; run: () => void };

export function CommandPalette() {
  const store = useStore();
  const { t } = useT();
  const tone = useTone();
  const { books, users, nav, requireAuth, logout, route, mode } = store;
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    const onEvent = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener(EVENT, onEvent);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(EVENT, onEvent);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setQ("");
      setActive(0);
      window.setTimeout(() => inputRef.current?.focus(), 30);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const rows = useMemo<Row[]>(() => {
    const query = q.trim().toLowerCase();
    const toneRows: Row[] = (["auto", "dawn", "day", "dusk", "night"] as ToneMode[]).map((m) => ({
      kind: "action",
      id: `tone-${m}`,
      label: t(`pal.tone.${m}`),
      hint: t("pal.toneHint"),
      icon: <ClockIcon className="w-4 h-4" />,
      run: () => tone.setMode(m),
    }));
    const actions: Row[] = [
      {
        kind: "action",
        id: "a-new",
        label: t("pal.new"),
        hint: t("pal.newHint"),
        icon: <QuillIcon className="w-4 h-4" />,
        run: () => requireAuth({ name: "compose", mode: "new" }),
      },
      {
        kind: "action",
        id: "a-catalog",
        label: t("pal.room"),
        hint: t("pal.roomHint"),
        icon: <GlobeIcon className="w-4 h-4" />,
        run: () => nav({ name: "catalog" }),
      },
      ...(store.user
        ? ([
            {
              kind: "action",
              id: "a-me",
              label: t("pal.me"),
              hint: t("pal.meHint"),
              icon: <UserIcon className="w-4 h-4" />,
              run: () => nav({ name: "profile" }),
            },
            {
              kind: "action",
              id: "a-out",
              label: t("pal.out"),
              hint: mode === "cloud" ? t("pal.outHint.cloud") : t("pal.outHint.demo"),
              icon: <UserIcon className="w-4 h-4" />,
              run: () => logout(),
            },
          ] as Row[])
        : ([
            {
              kind: "action",
              id: "a-in",
              label: t("pal.in"),
              hint: t("pal.inHint"),
              icon: <UserIcon className="w-4 h-4" />,
              run: () => nav({ name: "auth" }),
            },
          ] as Row[])),
      ...toneRows,
    ];

    const bookRows: Row[] = books
      .filter((b) => {
        if (!query) return false;
        const author = users.find((u) => u.id === b.authorId);
        return (
          b.title.toLowerCase().includes(query) ||
          (author?.name.toLowerCase().includes(query) ?? false) ||
          b.pages.some((p) => p.text.toLowerCase().includes(query))
        );
      })
      .slice(0, 6)
      .map((b) => ({
        kind: "book" as const,
        id: b.id,
        label: b.title,
        hint: t("pal.bookHint", t(sectionOf(b.sectionId).labelKey), !!b.alternativeOf),
        color: sectionOf(b.sectionId).color,
        run: () => nav({ name: "book", bookId: b.id }),
      }));

    if (query) {
      // книги с текстовым совпадением показываем вперёд, а действия — всегда под рукой
      return [...bookRows, ...actions];
    }
    // без запроса: действия + пара свежих книг для навигации
    const recent: Row[] = books.slice(0, 3).map((b) => ({
      kind: "book" as const,
      id: b.id,
      label: b.title,
      hint: t("pal.recentHint", t(sectionOf(b.sectionId).labelKey)),
      color: sectionOf(b.sectionId).color,
      run: () => nav({ name: "book", bookId: b.id }),
    }));
    return [...actions, ...recent];
  }, [q, books, users, nav, requireAuth, logout, store.user, mode, t, tone]);

  useEffect(() => {
    setActive(0);
  }, [q]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActive((a) => Math.min(a + 1, rows.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActive((a) => Math.max(a - 1, 0));
      } else if (e.key === "Enter" && rows[active]) {
        e.preventDefault();
        setOpen(false);
        rows[active].run();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, rows, active]);

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>('[data-on="true"]')?.scrollIntoView({ block: "nearest" });
  }, [active]);

  if (!open) return null;

  const isBookRoute = route.name === "book" ? route.bookId : "";

  return (
    <div className="fixed inset-0 z-[80]" role="dialog" aria-modal aria-label={t("pal.aria")}>
      <div className="absolute inset-0 bg-void/75 backdrop-blur-[3px]" onClick={() => setOpen(false)} />
      <div className="pal-in relative mx-auto mt-[14vh] w-[min(620px,92vw)]">
        <div className="glass rounded-2xl overflow-hidden shadow-[0_40px_90px_-30px_rgba(0,0,0,0.9)]">
          <div className="flex items-center gap-3 px-4 border-b border-edge">
            <SearchIcon className="w-4.5 h-4.5 text-dim shrink-0" />
            <input
              ref={inputRef}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("pal.searchPh")}
              className="flex-1 bg-transparent py-4 text-[15px] text-ivory placeholder:text-dim"
            />
            <span className="kbd">esc</span>
          </div>

          <div ref={listRef} className="max-h-[46vh] overflow-y-auto p-2">
            {rows.length === 0 && (
              <p className="px-4 py-8 text-center text-[13.5px] text-dim">{t("pal.empty")}</p>
            )}
            {rows.map((row, i) => (
              <button
                key={row.kind + row.id}
                data-on={i === active}
                onClick={() => {
                  setOpen(false);
                  row.run();
                }}
                onMouseEnter={() => setActive(i)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors duration-150 ${
                  i === active ? "bg-ember-500/12 text-ivory" : "text-sub hover:text-ivory"
                }`}
              >
                <span className="w-7 h-7 rounded-lg grid place-items-center shrink-0 glass-2">
                  {row.kind === "book" ? (
                    <span className="w-2.5 h-2.5 rounded-[3px]" style={{ background: row.color }} />
                  ) : (
                    (row as Extract<Row, { kind: "action" }>).icon
                  )}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-[14px] font-semibold truncate">
                    {row.kind === "book" ? `«${row.label}»` : row.label}
                  </span>
                  <span className="block text-[11.5px] text-dim truncate">{row.hint}</span>
                </span>
                {i === active && <CornerDownIcon className="w-4 h-4 text-ember-400 shrink-0" />}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4 px-4 py-2.5 border-t border-edge text-[11px] text-dim font-semibold">
            <span className="inline-flex items-center gap-1.5"><span className="kbd">↑</span><span className="kbd">↓</span> {t("pal.choose")}</span>
            <span className="inline-flex items-center gap-1.5"><span className="kbd">enter</span> {t("pal.open")}</span>
            <span className="ml-auto inline-flex items-center gap-1.5">
              {mode === "cloud" ? <BranchIcon className="w-3.5 h-3.5" /> : <BookIcon className="w-3.5 h-3.5" />}
              {t("pal.status", books.length, isBookRoute ? t("pal.where.book") : mode === "cloud" ? t("pal.where.cloud") : t("pal.where.demo"))}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Кнопка-триггер для шапки и героя. */
export function PaletteTrigger({ className = "" }: { className?: string }) {
  const { t } = useT();
  const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  return (
    <button
      onClick={() => openPalette()}
      className={`group flex items-center gap-2.5 px-3.5 py-2 rounded-xl glass-2 text-[13px] font-semibold text-dim hover:text-sub hover:border-edge-strong transition-colors duration-200 ${className}`}
      aria-label={t("pal.trigger.aria")}
    >
      <CommandIcon className="w-4 h-4" />
      <span className="hidden sm:inline">{t("pal.trigger.label")}</span>
      <span className="kbd ml-1">{isMac ? "⌘K" : "Ctrl K"}</span>
    </button>
  );
}
