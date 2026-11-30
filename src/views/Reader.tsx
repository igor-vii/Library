import { useEffect, useMemo, useRef, useState } from "react";
import { useStore, fmtDate, fmtNum, plural, sectionOf } from "../store";
import { Reveal } from "../components/Chrome";
import { BackIcon, BranchIcon, QuillIcon, LinkIcon, ArrowIcon, BookIcon, ClockIcon, ShareIcon } from "../components/Icons";

/* ================= прогресс чтения (Medium) ================= */

function ReadProgress({ boundsRef }: { boundsRef: React.RefObject<HTMLDivElement | null> }) {
  const [p, setP] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const el = boundsRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = rect.height - Math.min(window.innerHeight * 0.55, rect.height * 0.4);
      const passed = Math.min(window.innerHeight * 0.35, Math.max(0, -rect.top));
      setP(Math.max(0, Math.min(1, passed / Math.max(total, 1))));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [boundsRef]);
  return <div className="read-progress" style={{ transform: `scaleX(${p})`, width: "100%" }} aria-hidden />;
}

function AuthorStamp({ userId, date, label }: { userId: string; date: string; label?: string }) {
  const { users } = useStore();
  const u = users.find((x) => x.id === userId);
  return (
    <div className="flex items-center gap-2.5">
      <span
        className="w-8 h-8 rounded-full grid place-items-center font-display font-bold text-[13px] text-void shrink-0"
        style={{ background: "linear-gradient(135deg,#ffd9a0,#e9a23f)" }}
      >
        {u?.name.trim()[0]?.toUpperCase() ?? "·"}
      </span>
      <div className="leading-tight">
        <p className="text-[13px] font-bold text-inklet">
          {u?.name ?? "Архив фонда"}
          {label && <span className="font-semibold text-inklet/55"> · {label}</span>}
        </p>
        <p className="text-[11.5px] font-medium text-inklet/55">{fmtDate(date)}</p>
      </div>
    </div>
  );
}

export function Reader({ bookId, focusPageId }: { bookId: string; focusPageId?: string }) {
  const { books, users, nav, requireAuth, alternativesOf, originChain, toast } = useStore();
  const book = books.find((b) => b.id === bookId);
  const pageRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const articleRef = useRef<HTMLDivElement | null>(null);
  const [menuFor, setMenuFor] = useState<string | null>(null);

  useEffect(() => {
    if (!focusPageId) return;
    const t = window.setTimeout(() => {
      const el = pageRefs.current[focusPageId];
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 120);
    return () => window.clearTimeout(t);
  }, [focusPageId, bookId]);

  const chars = useMemo(() => (book ? book.pages.reduce((s, p) => s + p.text.length, 0) : 0), [book]);

  if (!book) {
    return (
      <div className="relative z-10 max-w-3xl mx-auto px-4 py-24 text-center">
        <BookIcon className="w-10 h-10 text-dim mx-auto mb-4" />
        <h1 className="font-display font-bold text-2xl text-ivory tracking-tight">Такой книги в фонде нет</h1>
        <p className="text-sub mt-2 text-[14px]">Возможно, запись была перенесена или никогда не существовала.</p>
        <button
          onClick={() => nav({ name: "catalog" })}
          className="press mt-6 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-ember-500 text-void font-bold text-[13px] hover:bg-ember-400 transition-colors"
        >
          <BackIcon className="w-4 h-4" /> Вернуться в читальный зал
        </button>
      </div>
    );
  }

  const sec = sectionOf(book.sectionId);
  const author = users.find((u) => u.id === book.authorId);
  const alts = alternativesOf(book.id);
  const chain = originChain(book);
  const origin = chain[chain.length - 1] ?? null;
  const minutes = Math.max(1, Math.round(chars / 1100));

  const altsByPage = (pageId: string) => alts.filter((a) => a.alternativeOf?.pageId === pageId);

  const parentBook = book.alternativeOf ? books.find((b) => b.id === book.alternativeOf?.bookId) : null;
  const parentPageNum =
    parentBook && book.alternativeOf
      ? parentBook.pages.findIndex((p) => p.id === book.alternativeOf?.pageId) + 1
      : 0;

  const share = () => {
    const url = window.location.href;
    const doToast = () => toast("Ссылка на книгу скопирована — отправьте её спорщику.");
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).then(doToast, doToast);
    } else {
      window.prompt("Скопируйте ссылку на книгу:", url);
      doToast();
    }
  };

  return (
    <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-8">
      {/* прогресс чтения — тонкая янтарная линия сверху */}
      <ReadProgress boundsRef={articleRef} />

      {/* хлебные крошки + шаринг */}
      <div className="flex items-center justify-between gap-3">
        <button
          onClick={() => nav({ name: "catalog" })}
          className="inline-flex items-center gap-2 text-[12.5px] font-bold text-sub hover:text-ember-300 transition-colors group"
        >
          <BackIcon className="w-4 h-4 transition-transform duration-300 group-hover:-translate-x-1" />
          Читальный зал · {sec.shelf}
        </button>
        <button
          onClick={share}
          className="press inline-flex items-center gap-2 px-3.5 py-2 rounded-xl glass-2 text-[12.5px] font-bold text-sub hover:text-ember-300 hover:border-ember-500/40 transition-all duration-200"
          title="Скопировать ссылку на книгу"
        >
          <ShareIcon className="w-4 h-4" />
          <span className="hidden sm:inline">Поделиться</span>
        </button>
      </div>

      <div className="grid lg:grid-cols-[1fr_320px] gap-8 mt-6 items-start">
        {/* ======== колонка страниц ======== */}
        <div ref={articleRef}>
          {/* связь с первоисточником */}
          {book.alternativeOf && parentBook && (
            <Reveal>
              <div className="rounded-xl border border-coral-500/35 border-l-4 !border-l-coral-500 bg-coral-500/[0.06] p-4 mb-6 flex flex-col sm:flex-row sm:items-center gap-3">
                <BranchIcon className="w-6 h-6 text-coral-400 shrink-0" />
                <div className="flex-1">
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-coral-400">
                    Альтернативное мнение · параллельная ветвь
                  </p>
                  <p className="text-[13.5px] text-sub leading-relaxed mt-1">
                    Эта книга выросла из несогласия со{" "}
                    <strong className="text-ivory">страницей {parentPageNum}</strong> книги{" "}
                    <button
                      onClick={() => nav({ name: "book", bookId: parentBook.id })}
                      className="link-under font-bold text-ember-300"
                    >
                      «{parentBook.title}»
                    </button>{" "}
                    (автор — {users.find((u) => u.id === parentBook.authorId)?.name ?? "—"}).
                  </p>
                  {origin && origin.id !== parentBook.id && (
                    <p className="text-[12px] text-dim mt-1.5">
                      Самый первый первоисточник: {" "}
                      <button
                        onClick={() => nav({ name: "book", bookId: origin.id })}
                        className="link-under font-semibold text-sub hover:text-ember-300"
                      >
                        «{origin.title}»
                      </button>
                    </p>
                  )}
                </div>
                <button
                  onClick={() => nav({ name: "book", bookId: parentBook.id, pageId: book.alternativeOf?.pageId })}
                  className="press shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-coral-500/60 text-coral-400 font-bold text-[12px] hover:bg-coral-500 hover:text-paper transition-all duration-200"
                >
                  <LinkIcon className="w-4 h-4" /> Прочесть первоисточник
                </button>
              </div>
            </Reveal>
          )}

          {/* заглавие книги */}
          <Reveal>
            <header className="mb-8">
              <p
                className="inline-flex items-center gap-2 px-3 py-1 rounded-lg text-[10.5px] font-bold uppercase tracking-[0.16em] text-void mb-4"
                style={{ background: `linear-gradient(120deg, ${sec.color}, ${sec.deep})` }}
              >
                {sec.label}
              </p>
              <h1 className="font-display font-black text-ivory text-4xl sm:text-5xl leading-[1.06] max-w-2xl tracking-tight">
                {book.title}
              </h1>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-4 text-[12.5px] font-semibold text-sub">
                <span>мысль открыта: {fmtDate(book.createdAt)}</span>
                <span className="text-dim">·</span>
                <span>{book.pages.length} {plural(book.pages.length, "страница", "страницы", "страниц")}</span>
                <span className="text-dim">·</span>
                <span>{fmtNum(chars)} знаков</span>
                <span className="text-dim">·</span>
                <span className="inline-flex items-center gap-1.5"><ClockIcon className="w-3.5 h-3.5" /> ~{minutes} мин чтения</span>
              </div>
            </header>
          </Reveal>

          {/* страницы */}
          <div className="space-y-7">
            {book.pages.map((page, i) => {
              const pageAlts = altsByPage(page.id);
              const isLast = i === book.pages.length - 1;
              return (
                <div key={page.id}>
                  <div
                    ref={(el) => { pageRefs.current[page.id] = el; }}
                    className={`paper-card paper-rule rounded-2xl px-5 sm:px-8 pt-6 pb-5 page-in ${focusPageId === page.id ? "flash-ring" : ""}`}
                    style={{ animationDelay: `${Math.min(i * 90, 360)}ms` }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-inklet/10">
                      <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-ember-700">
                        Страница {i + 1} · {i === 0 ? "первоначальная мысль" : "продолжение"}
                      </p>
                      <AuthorStamp userId={page.authorId} date={page.createdAt} label={i === 0 ? "автор мысли" : "продолжатель"} />
                    </div>
                    <p
                      className={`font-display text-[16.5px] leading-[1.85] text-inklet pt-5 whitespace-pre-line ${i === 0 ? "dropcap" : ""}`}
                    >
                      {page.text}
                    </p>

                    <div className="flex flex-wrap items-center gap-2.5 pt-5 mt-2 border-t border-inklet/10">
                      <button
                        onClick={() => requireAuth({ name: "compose", mode: "continue", bookId: book.id })}
                        className="press inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-inklet text-paper text-[12px] font-bold transition-all duration-200 hover:bg-[#31402f]"
                        title="Дописать следующую страницу"
                      >
                        <QuillIcon className="w-4 h-4" /> Продолжить со страницы {i + 1}
                      </button>
                      <button
                        onClick={() => requireAuth({ name: "compose", mode: "branch", bookId: book.id, pageId: page.id })}
                        className="press inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-coral-500/70 text-coral-600 text-[12px] font-bold hover:bg-coral-500 hover:text-paper hover:border-coral-500 transition-all duration-200"
                        title="Создать альтернативное мнение от этой страницы"
                      >
                        <BranchIcon className="w-4 h-4" /> Не согласен — ветвь
                      </button>
                      <span className="ml-auto text-[11px] font-semibold text-inklet/45">{fmtNum(page.text.length)} знаков</span>
                    </div>
                  </div>

                  {/* ветви, растущие из этой страницы */}
                  {pageAlts.length > 0 && (
                    <div className="ml-3 sm:ml-6 mt-3 border-l-2 border-dashed border-coral-500/50 pl-4 space-y-2">
                      {pageAlts.map((a) => {
                        const aa = users.find((u) => u.id === a.authorId);
                        return (
                          <button
                            key={a.id}
                            onClick={() => nav({ name: "book", bookId: a.id })}
                            className="w-full text-left rounded-xl glass border-coral-500/35 hover:border-coral-500 px-4 py-3 transition-all duration-300 hover:-translate-y-0.5 group press"
                          >
                            <p className="text-[10.5px] font-bold uppercase tracking-[0.15em] text-coral-400 flex items-center gap-1.5">
                              <BranchIcon className="w-3.5 h-3.5 branch-pulse" /> ветвь несогласия от этой страницы
                            </p>
                            <p className="font-display font-bold text-[15px] text-ivory leading-snug mt-1">«{a.title}»</p>
                            <p className="text-[11.5px] text-sub font-semibold mt-1 group-hover:text-coral-400 transition-colors inline-flex items-center gap-1.5">
                              {aa?.name ?? "Архив фонда"} · {fmtDate(a.createdAt)}
                              <ArrowIcon className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {isLast && (
                    <div className="flex items-center gap-4 py-2">
                      <span className="h-px flex-1 bg-edge" />
                      <span className="font-display italic text-[13px] text-dim">
                        здесь книга обрывается — следующая страница может быть вашей
                      </span>
                      <span className="h-px flex-1 bg-edge" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => requireAuth({ name: "compose", mode: "continue", bookId: book.id })}
              className="press group inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl bg-ember-500 text-void font-bold text-[13.5px] transition-all duration-300 hover:bg-ember-400 hover:shadow-[var(--shadow-ember)]"
            >
              <QuillIcon className="w-4.5 h-4.5" />
              Дописать страницу {book.pages.length + 1}
              <ArrowIcon className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
            <button
              onClick={() => requireAuth({ name: "compose", mode: "new" })}
              className="press inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl border border-edge-strong text-sub font-bold text-[13.5px] transition-all duration-300 hover:border-ember-500/50 hover:text-ember-300"
            >
              Или записать собственную мысль
            </button>
          </div>
        </div>

        {/* ======== боковая колонка ======== */}
        <aside className="lg:sticky lg:top-24 space-y-4">
          <Reveal delay={120}>
            <div className="glass rounded-2xl p-5">
              <div className="flex items-center justify-between gap-2 mb-3">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-ember-400">Формуляр книги</p>
                <button
                  onClick={() => setMenuFor(menuFor === "meta" ? null : "meta")}
                  className="lg:hidden text-[11px] font-bold text-dim"
                  aria-label="Свернуть"
                >
                  {menuFor === "meta" ? "−" : "+"}
                </button>
              </div>
              <dl className={`space-y-2.5 text-[13px] ${menuFor === "meta" ? "hidden lg:block" : ""}`}>
                <div className="flex justify-between gap-3">
                  <dt className="text-dim font-semibold">Автор мысли</dt>
                  <dd className="text-ivory font-bold text-right">{author?.name ?? "Архив фонда"}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-dim font-semibold">Открыта</dt>
                  <dd className="text-sub font-semibold">{fmtDate(book.createdAt)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-dim font-semibold">Отдел</dt>
                  <dd className="font-semibold inline-flex items-center gap-1.5" style={{ color: sec.color }}>
                    <span className="w-2 h-2 rounded-[3px]" style={{ background: sec.color }} />
                    {sec.label}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-dim font-semibold">Продолжатели</dt>
                  <dd className="text-sub font-semibold">
                    {new Set(book.pages.map((p) => p.authorId)).size}{" "}
                    {plural(new Set(book.pages.map((p) => p.authorId)).size, "автор", "автора", "авторов")}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-dim font-semibold">Последняя запись</dt>
                  <dd className="text-sub font-semibold">{fmtDate(book.pages[book.pages.length - 1]?.createdAt ?? book.createdAt)}</dd>
                </div>
              </dl>

              {book.alternativeOf && parentBook && (
                <button
                  onClick={() => nav({ name: "book", bookId: parentBook.id, pageId: book.alternativeOf?.pageId })}
                  className="mt-4 w-full inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl glass-2 text-[12.5px] font-bold text-sub hover:text-ember-300 hover:border-ember-500/40 transition-all duration-200"
                >
                  <LinkIcon className="w-4 h-4 shrink-0" />
                  <span className="truncate">Первоисточник: «{parentBook.title}»</span>
                </button>
              )}
            </div>
          </Reveal>

          <Reveal delay={200}>
            <div className="glass rounded-2xl p-5">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-coral-400 mb-3 flex items-center gap-2">
                <BranchIcon className="w-4 h-4" /> Параллельные ветви
              </p>
              {alts.length === 0 ? (
                <p className="text-[13px] text-dim leading-relaxed">
                  У этой книги пока нет ветвей несогласия. Если не согласны с любой страницей — откройте первую.
                </p>
              ) : (
                <ul className="space-y-2.5">
                  {alts.map((a) => {
                    const aa = users.find((u) => u.id === a.authorId);
                    const fromNum = book.pages.findIndex((p) => p.id === a.alternativeOf?.pageId) + 1;
                    return (
                      <li key={a.id}>
                        <button
                          onClick={() => nav({ name: "book", bookId: a.id })}
                          className="w-full text-left rounded-xl glass-2 hover:border-coral-500/50 px-3.5 py-3 transition-all duration-200 group"
                        >
                          <p className="text-[10.5px] font-bold text-coral-400">от страницы {fromNum}</p>
                          <p className="font-display font-semibold text-[14px] text-ivory leading-snug mt-0.5 group-hover:text-coral-400 transition-colors">
                            «{a.title}»
                          </p>
                          <p className="text-[11.5px] text-dim font-semibold mt-0.5">{aa?.name ?? "Архив фонда"} · {fmtDate(a.createdAt)}</p>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </Reveal>

          <Reveal delay={260}>
            <div className="rounded-2xl border border-ember-500/30 bg-ember-500/[0.06] p-5">
              <p className="font-display font-bold text-[15px] text-ember-300 mb-1.5">Правила фонда</p>
              <ul className="text-[12.5px] text-sub leading-relaxed space-y-1.5">
                <li>· первоначальная мысль — до {fmtNum(10000)} знаков;</li>
                <li>· каждое продолжение — до {fmtNum(5000)} знаков;</li>
                <li>· число продолжений не ограничено ни для кого;</li>
                <li>· каждая запись фиксирует автора и дату.</li>
              </ul>
            </div>
          </Reveal>
        </aside>
      </div>
    </div>
  );
}
