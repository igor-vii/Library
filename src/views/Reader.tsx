import { useEffect, useMemo, useRef } from "react";
import { useStore, fmtDate, fmtNum, plural, sectionOf } from "../store";
import { Reveal } from "../components/Chrome";
import { BackIcon, BranchIcon, QuillIcon, LinkIcon, ArrowIcon, BookIcon, ClockIcon } from "../components/Icons";

function AuthorStamp({ userId, date, label }: { userId: string; date: string; label?: string }) {
  const { users } = useStore();
  const u = users.find((x) => x.id === userId);
  return (
    <div className="flex items-center gap-2.5">
      <span
        className="w-8 h-8 rounded-full grid place-items-center font-display font-bold text-[13px] text-ink-950 shrink-0"
        style={{ background: "linear-gradient(135deg,#e8c987,#c29a3f)" }}
      >
        {u?.name.trim()[0]?.toUpperCase() ?? "?"}
      </span>
      <div className="leading-tight">
        <p className="text-[13px] font-bold text-inklet">
          {u?.name ?? "Неизвестный автор"}
          {label && <span className="font-semibold text-inklet/55"> · {label}</span>}
        </p>
        <p className="text-[11.5px] font-medium text-inklet/55">{fmtDate(date)}</p>
      </div>
    </div>
  );
}

export function Reader({ bookId, focusPageId }: { bookId: string; focusPageId?: string }) {
  const { books, users, nav, requireAuth, alternativesOf, originChain } = useStore();
  const book = books.find((b) => b.id === bookId);
  const pageRefs = useRef<Record<string, HTMLDivElement | null>>({});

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
        <h1 className="font-display font-bold text-2xl text-mist">Такой книги в фонде нет</h1>
        <p className="text-fog mt-2 text-[14px]">Возможно, запись была перенесена или никогда не существовала.</p>
        <button
          onClick={() => nav({ name: "catalog" })}
          className="mt-6 inline-flex items-center gap-2 px-5 py-3 rounded-sm bg-brass-500 text-ink-950 font-bold text-[13px] uppercase tracking-wide hover:bg-brass-300 transition-colors"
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

  return (
    <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-8">
      {/* хлебные крошки */}
      <button
        onClick={() => nav({ name: "catalog" })}
        className="inline-flex items-center gap-2 text-[12.5px] font-bold uppercase tracking-wide text-fog hover:text-brass-300 transition-colors group"
      >
        <BackIcon className="w-4 h-4 transition-transform duration-300 group-hover:-translate-x-1" />
        Читальный зал · {sec.shelf}
      </button>

      <div className="grid lg:grid-cols-[1fr_320px] gap-8 mt-6 items-start">
        {/* ======== колонка страниц ======== */}
        <div>
          {/* связь с первоисточником */}
          {book.alternativeOf && parentBook && (
            <Reveal>
              <div className="rounded-sm border-l-4 border-clay-500 bg-ink-800/70 p-4 mb-6 flex flex-col sm:flex-row sm:items-center gap-3">
                <BranchIcon className="w-6 h-6 text-clay-400 shrink-0" />
                <div className="flex-1">
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-clay-400">
                    Альтернативное мнение · параллельная ветвь
                  </p>
                  <p className="text-[13.5px] text-fog leading-relaxed mt-1">
                    Эта книга выросла из несогласия со{" "}
                    <strong className="text-mist">страницей {parentPageNum}</strong> книги{" "}
                    <button
                      onClick={() => nav({ name: "book", bookId: parentBook.id })}
                      className="link-under font-bold text-brass-300"
                    >
                      «{parentBook.title}»
                    </button>{" "}
                    (автор — {users.find((u) => u.id === parentBook.authorId)?.name ?? "—"}).
                  </p>
                  {origin && origin.id !== parentBook.id && (
                    <p className="text-[12px] text-dim mt-1.5">
                      Самый первый первоисточник:{" "}
                      <button
                        onClick={() => nav({ name: "book", bookId: origin.id })}
                        className="link-under font-semibold text-fog hover:text-brass-300"
                      >
                        «{origin.title}»
                      </button>
                    </p>
                  )}
                </div>
                <button
                  onClick={() => nav({ name: "book", bookId: parentBook.id, pageId: book.alternativeOf?.pageId })}
                  className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-sm border border-clay-500/60 text-clay-400 font-bold text-[12px] uppercase tracking-wide hover:bg-clay-500 hover:text-paper transition-all duration-300"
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
                className="inline-flex items-center gap-2 px-3 py-1 rounded-sm text-[10.5px] font-bold uppercase tracking-[0.16em] text-ink-950 mb-4"
                style={{ background: `linear-gradient(120deg, ${sec.color}, ${sec.deep})` }}
              >
                {sec.label}
              </p>
              <h1 className="font-display font-black text-mist text-4xl sm:text-5xl leading-[1.05] max-w-2xl">
                {book.title}
              </h1>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-4 text-[12.5px] font-semibold text-fog">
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
                    className={`paper-card paper-rule rounded-sm px-5 sm:px-8 pt-6 pb-5 page-in ${focusPageId === page.id ? "flash-ring" : ""}`}
                    style={{ animationDelay: `${Math.min(i * 90, 360)}ms` }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-inklet/12">
                      <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-brass-600">
                        Страница {i + 1} · {i === 0 ? "первоначальная мысль" : "продолжение"}
                      </p>
                      <AuthorStamp userId={page.authorId} date={page.createdAt} label={i === 0 ? "автор мысли" : "продолжатель"} />
                    </div>
                    <p className="font-display text-[16.5px] leading-[1.85] text-inklet pt-5 whitespace-pre-line">{page.text}</p>

                    <div className="flex flex-wrap items-center gap-2.5 pt-5 mt-2 border-t border-inklet/12">
                      <button
                        onClick={() => requireAuth({ name: "compose", mode: "continue", bookId: book.id })}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-inklet text-paper text-[12px] font-bold uppercase tracking-wide hover:bg-ink-700 transition-all duration-300 active:scale-[0.97]"
                        title="Дописать следующую страницу"
                      >
                        <QuillIcon className="w-4 h-4" /> Продолжить со страницы {i + 1}
                      </button>
                      <button
                        onClick={() => requireAuth({ name: "compose", mode: "branch", bookId: book.id, pageId: page.id })}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-sm border border-clay-500/70 text-clay-500 text-[12px] font-bold uppercase tracking-wide hover:bg-clay-500 hover:text-paper transition-all duration-300 active:scale-[0.97]"
                        title="Создать альтернативное мнение от этой страницы"
                      >
                        <BranchIcon className="w-4 h-4" /> Не согласен — ветвь
                      </button>
                      <span className="ml-auto text-[11px] font-semibold text-inklet/45">{fmtNum(page.text.length)} знаков</span>
                    </div>
                  </div>

                  {/* ветви, растущие из этой страницы */}
                  {pageAlts.length > 0 && (
                    <div className="ml-3 sm:ml-6 mt-3 border-l-2 border-dashed border-clay-500/50 pl-4 space-y-2">
                      {pageAlts.map((a) => {
                        const aa = users.find((u) => u.id === a.authorId);
                        return (
                          <button
                            key={a.id}
                            onClick={() => nav({ name: "book", bookId: a.id })}
                            className="w-full text-left rounded-sm bg-ink-800/80 border border-clay-500/35 hover:border-clay-500 px-4 py-3 transition-all duration-300 hover:-translate-y-0.5 group"
                          >
                            <p className="text-[10.5px] font-bold uppercase tracking-[0.15em] text-clay-400 flex items-center gap-1.5">
                              <BranchIcon className="w-3.5 h-3.5 branch-pulse" /> ветвь несогласия от этой страницы
                            </p>
                            <p className="font-display font-bold text-[15px] text-mist leading-snug mt-1">«{a.title}»</p>
                            <p className="text-[11.5px] text-fog font-semibold mt-1 group-hover:text-clay-400 transition-colors inline-flex items-center gap-1.5">
                              {aa?.name ?? "—"} · {fmtDate(a.createdAt)}
                              <ArrowIcon className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {isLast && (
                    <div className="flex items-center gap-4 py-2">
                      <span className="h-px flex-1 bg-ink-700" />
                      <span className="font-display italic text-[13px] text-dim">
                        здесь книга пока обрывается — следующая страница может быть вашей
                      </span>
                      <span className="h-px flex-1 bg-ink-700" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => requireAuth({ name: "compose", mode: "continue", bookId: book.id })}
              className="group inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-sm bg-brass-500 text-ink-950 font-bold text-[13.5px] uppercase tracking-wide hover:bg-brass-300 transition-all duration-300 hover:shadow-[0_14px_30px_-10px_rgba(194,154,63,0.5)] active:scale-[0.98]"
            >
              <QuillIcon className="w-4.5 h-4.5" />
              Дописать страницу {book.pages.length + 1}
              <ArrowIcon className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
            <button
              onClick={() => requireAuth({ name: "compose", mode: "new" })}
              className="inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-sm border border-ink-600 text-fog font-bold text-[13.5px] uppercase tracking-wide hover:border-brass-500/60 hover:text-brass-300 transition-all duration-300"
            >
              Или записать собственную мысль
            </button>
          </div>
        </div>

        {/* ======== боковая карточка ======== */}
        <aside className="lg:sticky lg:top-24 space-y-4">
          <Reveal delay={120}>
            <div className="rounded-sm border border-ink-700 bg-ink-800/60 p-5">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-brass-400 mb-3">Формуляр книги</p>
              <dl className="space-y-2.5 text-[13px]">
                <div className="flex justify-between gap-3">
                  <dt className="text-dim font-semibold">Автор мысли</dt>
                  <dd className="text-mist font-bold text-right">{author?.name ?? "—"}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-dim font-semibold">Открыта</dt>
                  <dd className="text-fog font-semibold">{fmtDate(book.createdAt)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-dim font-semibold">Отдел</dt>
                  <dd className="font-semibold inline-flex items-center gap-1.5" style={{ color: sec.color }}>
                    <span className="w-2 h-2 rounded-[2px]" style={{ background: sec.color }} />
                    {sec.label}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-dim font-semibold">Продолжатели</dt>
                  <dd className="text-fog font-semibold">
                    {new Set(book.pages.map((p) => p.authorId)).size}{" "}
                    {plural(new Set(book.pages.map((p) => p.authorId)).size, "автор", "автора", "авторов")}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-dim font-semibold">Последняя запись</dt>
                  <dd className="text-fog font-semibold">{fmtDate(book.pages[book.pages.length - 1]?.createdAt ?? book.createdAt)}</dd>
                </div>
              </dl>

              {book.alternativeOf && parentBook && (
                <button
                  onClick={() => nav({ name: "book", bookId: parentBook.id, pageId: book.alternativeOf?.pageId })}
                  className="mt-4 w-full inline-flex items-center gap-2 px-3.5 py-2.5 rounded-sm bg-ink-700/60 border border-ink-600 text-[12.5px] font-bold text-fog hover:text-brass-300 hover:border-brass-500/50 transition-all duration-300"
                >
                  <LinkIcon className="w-4 h-4 shrink-0" />
                  <span className="truncate">Первоисточник: «{parentBook.title}»</span>
                </button>
              )}
            </div>
          </Reveal>

          <Reveal delay={200}>
            <div className="rounded-sm border border-ink-700 bg-ink-800/60 p-5">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-clay-400 mb-3 flex items-center gap-2">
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
                          className="w-full text-left rounded-sm bg-ink-900/70 border border-ink-700 hover:border-clay-500/60 px-3.5 py-3 transition-all duration-300 group"
                        >
                          <p className="text-[10.5px] font-bold text-clay-400 uppercase tracking-wide">от страницы {fromNum}</p>
                          <p className="font-display font-semibold text-[14px] text-mist leading-snug mt-0.5 group-hover:text-clay-400 transition-colors">
                            «{a.title}»
                          </p>
                          <p className="text-[11.5px] text-dim font-semibold mt-0.5">{aa?.name} · {fmtDate(a.createdAt)}</p>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </Reveal>

          <Reveal delay={260}>
            <div className="rounded-sm border border-brass-500/35 bg-brass-500/[0.07] p-5">
              <p className="font-display font-bold text-[15px] text-brass-300 mb-1.5">Правила фонда</p>
              <ul className="text-[12.5px] text-fog leading-relaxed space-y-1.5">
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
