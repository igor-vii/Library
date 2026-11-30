import { useMemo, useState } from "react";
import {
  useStore,
  SECTIONS,
  fmtDate,
  fmtNum,
  excerpt,
  plural,
  sectionOf,
  type Book,
  type SectionId,
} from "../store";
import { Reveal, CountUp, Skeleton } from "../components/Chrome";
import { PaletteTrigger } from "../components/CommandPalette";
import { SearchIcon, BranchIcon, QuillIcon, ArrowIcon, ClockIcon } from "../components/Icons";

/* ================= корешок книги ================= */

function Spine({ book, onOpen, index }: { book: Book; onOpen: () => void; index: number }) {
  const { users, alternativesOf } = useStore();
  const author = users.find((u) => u.id === book.authorId);
  const sec = sectionOf(book.sectionId);
  const pages = book.pages.length;
  const alts = alternativesOf(book.id).length;
  const isAlt = !!book.alternativeOf;
  const chars = book.pages.reduce((s, p) => s + p.text.length, 0);
  const w = Math.min(78, 46 + pages * 7);
  const h = Math.min(216, 142 + pages * 13 + index * 2);

  return (
    <div className="relative group shrink-0" style={{ width: w }}>
      <button
        onClick={onOpen}
        className="spine-book relative block w-full rounded-t-[6px] rounded-b-[3px] text-left"
        style={{
          height: h,
          background: `linear-gradient(105deg, ${sec.deep} 0%, ${sec.color} 26%, ${sec.color} 78%, ${sec.deep} 100%)`,
          boxShadow:
            "inset 0 2px 0 rgba(255,255,255,0.3), inset -4px 0 8px rgba(0,0,0,0.4), 0 12px 22px -10px rgba(0,0,0,0.75)",
        }}
        aria-label={`Читать: ${book.title}`}
      >
        <span className="absolute top-2 left-1/2 -translate-x-1/2 w-[70%] h-[3px] rounded-full bg-void/30" />
        <span
          className="spine absolute inset-x-0 top-7 bottom-7 px-1.5 flex flex-col items-center justify-between overflow-hidden font-display text-void"
        >
          <span className="text-[12.5px] font-bold leading-[1.25] max-h-[68%] overflow-hidden text-center drop-shadow-[0_1px_0_rgba(255,255,255,0.15)]">
            {book.title}
          </span>
          <span className="text-[9.5px] font-semibold uppercase tracking-wide opacity-80">
            {author?.name.split(" ").pop() ?? "—"}
          </span>
        </span>
        <span className="absolute bottom-2 left-1/2 -translate-x-1/2 w-[70%] h-[3px] rounded-full bg-void/30" />
        {isAlt && (
          <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-coral-500 text-paper grid place-items-center shadow-md">
            <BranchIcon className="w-3.5 h-3.5" />
          </span>
        )}
      </button>

      {/* карточка-формуляр при наведении */}
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-64 pointer-events-none opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 z-30">
        <div className="glass rounded-xl p-3.5 shadow-[var(--shadow-lift)]">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em]" style={{ color: sec.color }}>
            {sec.label}
            {isAlt && <span className="text-coral-400"> · альтернатива</span>}
          </p>
          <p className="font-display font-bold text-[14.5px] leading-snug mt-1 text-ivory">{book.title}</p>
          <p className="text-[11.5px] mt-1.5 font-medium text-sub">
            {author?.name} · {fmtDate(book.createdAt)}
          </p>
          <p className="text-[11.5px] font-medium text-sub">
            {pages} {plural(pages, "страница", "страницы", "страниц")} · {fmtNum(chars)} знаков
            {alts > 0 && <> · ветвей: {alts}</>}
          </p>
        </div>
        <div className="w-3 h-3 glass rotate-45 mx-auto -mt-1.5 !border-t-0 !border-l-0" />
      </div>
    </div>
  );
}

/* ================= полка ================= */

function Shelf({ sectionId, books, delay }: { sectionId: SectionId; books: Book[]; delay: number }) {
  const { nav, requireAuth } = useStore();
  const sec = sectionOf(sectionId);
  const sorted = [...books].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

  return (
    <Reveal delay={delay}>
      <section className="mb-14">
        <div className="flex items-end justify-between gap-4 mb-4">
          <div className="flex items-center gap-3.5">
            <span
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-[0.16em] text-void"
              style={{ background: `linear-gradient(120deg, ${sec.color}, ${sec.deep})` }}
            >
              {sec.shelf}
            </span>
            <h3 className="font-display font-bold text-2xl sm:text-[27px] text-ivory tracking-tight">{sec.label}</h3>
          </div>
          <p className="text-[12px] text-dim font-medium shrink-0 hidden sm:block">
            {sorted.length} {plural(sorted.length, "книга", "книги", "книг")}
          </p>
        </div>

        <div className="relative pl-1 pr-3 pb-0 overflow-x-auto">
          {sorted.length === 0 ? (
            <div className="h-40 rounded-xl border border-dashed border-edge-strong grid place-items-center mb-1">
              <button
                onClick={() => requireAuth({ name: "compose", mode: "new" })}
                className="text-[13.5px] text-sub hover:text-ember-300 transition-colors font-medium inline-flex items-center gap-2"
              >
                <QuillIcon className="w-4 h-4" /> Полка пуста — запишите первую мысль отдела
              </button>
            </div>
          ) : (
            <div className="flex items-end gap-2.5 pt-10 min-w-max px-1">
              {sorted.map((b, i) => (
                <Spine key={b.id} book={b} index={i} onOpen={() => nav({ name: "book", bookId: b.id })} />
              ))}
              <button
                onClick={() => requireAuth({ name: "compose", mode: "new" })}
                className="shrink-0 w-14 h-36 rounded-t-[6px] border-2 border-dashed border-edge-strong text-dim hover:text-ember-300 hover:border-ember-500/60 transition-all duration-300 grid place-items-center self-end hover:h-40"
                title="Добавить мысль на эту полку"
              >
                <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none">
                  <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            </div>
          )}
          {/* доска полки */}
          <div className="shelf-board h-[13px] rounded-[4px] -mx-1" />
        </div>
      </section>
    </Reveal>
  );
}

/* ================= сетка карточек (поиск) ================= */

function BookCard({ book, delay }: { book: Book; delay: number }) {
  const { nav, users } = useStore();
  const sec = sectionOf(book.sectionId);
  const author = users.find((u) => u.id === book.authorId);
  const isAlt = !!book.alternativeOf;
  const pages = book.pages.length;
  const first = book.pages[0];
  const chars = book.pages.reduce((s, p) => s + p.text.length, 0);
  const minutes = Math.max(1, Math.round(chars / 1100));

  return (
    <Reveal delay={delay}>
      <button
        onClick={() => nav({ name: "book", bookId: book.id })}
        className="glass rounded-2xl p-5 text-left w-full transition-all duration-300 hover:-translate-y-1.5 hover:border-ember-500/35 hover:shadow-[var(--shadow-lift)] group press"
      >
        <div className="flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.15em]">
          <span className="inline-flex items-center gap-1.5" style={{ color: sec.color }}>
            <span className="w-2 h-2 rounded-[3px]" style={{ background: sec.color }} />
            {sec.label}
          </span>
          {isAlt && (
            <span className="inline-flex items-center gap-1 text-coral-400">
              <BranchIcon className="w-3 h-3" /> альтернатива
            </span>
          )}
          <span className="ml-auto inline-flex items-center gap-1 text-dim normal-case tracking-normal font-semibold">
            <ClockIcon className="w-3.5 h-3.5" /> ~{minutes} мин
          </span>
        </div>
        <h4 className="font-display font-bold text-[19px] leading-snug mt-2.5 text-ivory group-hover:text-ember-300 transition-colors tracking-tight">
          {book.title}
        </h4>
        <p className="text-[13px] leading-relaxed text-sub mt-2">{excerpt(first?.text ?? "", 150)}</p>
        <div className="flex items-center gap-3 mt-4 text-[11.5px] font-semibold text-dim">
          <span className="text-sub">{author?.name}</span>
          <span className="w-1 h-1 rounded-full bg-edge-strong" />
          <span>{fmtDate(book.createdAt)}</span>
          <span className="ml-auto inline-flex items-center gap-1.5 text-ember-400">
            читать <ArrowIcon className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
          </span>
        </div>
        <p className="sr-only">{pages} страниц</p>
      </button>
    </Reveal>
  );
}

/* ================= главная ================= */

export function Catalog() {
  const { books, users, requireAuth, nav, loading } = useStore();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "origins" | "alts">("all");

  const q = query.trim().toLowerCase();

  const matches = useMemo(() => {
    let list = books;
    if (filter === "origins") list = list.filter((b) => !b.alternativeOf);
    if (filter === "alts") list = list.filter((b) => !!b.alternativeOf);
    if (q) {
      list = list.filter((b) => {
        const author = users.find((u) => u.id === b.authorId);
        return (
          b.title.toLowerCase().includes(q) ||
          (author?.name.toLowerCase().includes(q) ?? false) ||
          b.pages.some((p) => p.text.toLowerCase().includes(q))
        );
      });
    }
    return list;
  }, [books, users, q, filter]);

  const searching = q.length > 0;

  const stats = useMemo(() => {
    const pages = books.reduce((s, b) => s + b.pages.length, 0);
    const branches = books.filter((b) => b.alternativeOf).length;
    const chars = books.reduce((s, b) => s + b.pages.reduce((x, p) => x + p.text.length, 0), 0);
    const authors = new Set(books.flatMap((b) => [b.authorId, ...b.pages.map((p) => p.authorId)]).filter((a) => a !== "anon")).size;
    return { pages, branches, chars, authors };
  }, [books]);

  const freshPages = useMemo(() => {
    return books
      .flatMap((b) => b.pages.map((p) => ({ book: b, page: p })))
      .sort((a, b) => (a.page.createdAt < b.page.createdAt ? 1 : -1))
      .slice(0, 4);
  }, [books]);

  return (
    <div className="relative z-10">
      {/* ===== заглавие ===== */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-14 sm:pt-20 pb-10">
        <div className="grid lg:grid-cols-[1.5fr_1fr] gap-10 items-end">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-[0.3em] text-ember-400 mb-5 flex items-center gap-3">
              <span className="h-px w-10 bg-ember-500/60" />
              вольное книгохранилище · вход свободный
            </p>
            <h1 className="font-display font-black text-ivory leading-[1.0] text-[11vw] sm:text-6xl lg:text-[76px] tracking-tight">
              <span className="mask-line"><span>Мысль не заканчивается</span></span>
              <span className="mask-line">
                <span style={{ animationDelay: "0.12s" }} className="italic text-ember-400 font-bold">
                  на последней странице.
                </span>
              </span>
            </h1>
            <p className="mt-6 text-[15px] sm:text-base text-sub leading-relaxed max-w-xl">
              Каждая книга здесь — первоначальная мысль, которую{" "}
              <em className="text-ivory not-italic font-semibold">любой читатель дописывает дальше</em>. А там, где вы не
              согласны, — открывается <span className="text-coral-400 font-semibold">параллельная ветвь</span>: отдельная
              книга со ссылкой на первоисточник.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                onClick={() => requireAuth({ name: "compose", mode: "new" })}
                className="press group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-ember-500 text-void font-bold text-[13.5px] transition-all duration-300 hover:bg-ember-400 hover:shadow-[var(--shadow-ember)]"
              >
                <QuillIcon className="w-4.5 h-4.5" />
                Записать мысль
                <ArrowIcon className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </button>
              <a
                href="#shelves"
                className="press inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl border border-edge-strong text-sub font-bold text-[13.5px] transition-all duration-300 hover:border-ember-500/50 hover:text-ember-300"
              >
                Осмотреть полки
              </a>
              <span className="hidden xl:inline-flex ml-1"><PaletteTrigger /></span>
            </div>
          </div>

          {/* учётная карточка фонда */}
          <Reveal delay={150}>
            <div className="glass rounded-2xl p-6 relative overflow-hidden">
              <div className="absolute -top-8 -right-8 w-32 h-32 opacity-[0.14]" aria-hidden>
                <svg viewBox="0 0 100 100" fill="none">
                  <circle cx="50" cy="50" r="38" stroke="#e9a23f" strokeWidth="3" strokeDasharray="6 5" />
                  <path d="M50 22v28l20 12" stroke="#e9a23f" strokeWidth="3" strokeLinecap="round" />
                </svg>
              </div>
              <p className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-dim mb-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-ember-500 live-dot" />
                Учётная карточка фонда
              </p>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-4">
                <div>
                  <dt className="text-[11px] font-semibold text-dim">книг в фонде</dt>
                  <dd className="font-display font-black text-[30px] leading-none text-ivory">
                    <CountUp value={books.length} />
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold text-dim">страниц дописано</dt>
                  <dd className="font-display font-black text-[30px] leading-none text-ivory">
                    <CountUp value={stats.pages} />
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold text-dim">ветвей несогласия</dt>
                  <dd className="font-display font-black text-[30px] leading-none text-coral-400">
                    <CountUp value={stats.branches} />
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold text-dim">авторов пишут</dt>
                  <dd className="font-display font-black text-[30px] leading-none text-ivory">
                    <CountUp value={stats.authors} />
                  </dd>
                </div>
              </dl>
              <p className="mt-5 pt-4 border-t border-edge text-[11.5px] text-dim font-medium leading-relaxed">
                первоначальная мысль — до {fmtNum(10000)} знаков · продолжение — до {fmtNum(5000)} · число продолжений
                не ограничено: у каждой книги нет последнего автора
              </p>
            </div>
          </Reveal>
        </div>
      </div>

      {/* ===== каталожный ящик: поиск и фильтры ===== */}
      <div id="shelves" className="max-w-6xl mx-auto px-4 sm:px-6 scroll-mt-20">
        <Reveal>
          <div className="flex flex-col sm:flex-row gap-3 mb-10 items-stretch sm:items-center">
            <label className="relative flex-1 group">
              <SearchIcon className="w-4.5 h-4.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-dim group-focus-within:text-ember-400 transition-colors" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Искать по мыслям, авторам и страницам…"
                className="w-full pl-10 pr-4 py-3 rounded-xl glass-2 text-[14px] text-ivory placeholder:text-dim transition-colors duration-200 focus:border-ember-500/50"
              />
            </label>
            <div className="flex gap-1.5">
              {(
                [
                  ["all", "Все книги"],
                  ["origins", "Первоисточники"],
                  ["alts", "Альтернативы"],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  onClick={() => setFilter(val)}
                  className={`press px-3.5 py-2.5 rounded-xl text-[12px] font-bold transition-all duration-200 border ${
                    filter === val
                      ? "bg-ivory text-void border-ivory"
                      : "border-edge text-sub hover:text-ivory hover:border-edge-strong"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </Reveal>

        {loading ? (
          /* скелетон полок при первой загрузке фонда */
          <div className="space-y-12 pb-10">
            {[0, 1, 2].map((row) => (
              <div key={row}>
                <Skeleton className="h-8 w-64 mb-6" />
                <div className="flex items-end gap-3">
                  {[52, 64, 47, 58, 40, 62, 55, 48].map((w, i) => (
                    <Skeleton key={i} className="rounded-t-md rounded-b-sm" style={{ width: w, height: 150 }} />
                  ))}
                </div>
                <Skeleton className="h-3 w-full mt-0 rounded-md" />
              </div>
            ))}
          </div>
        ) : searching ? (
          <div className="mb-8">
            <p className="text-[13px] text-sub mb-5">
              Найдено: <strong className="text-ivory">{matches.length}</strong>{" "}
              {plural(matches.length, "книга", "книги", "книг")} по запросу «{query.trim()}»
            </p>
            {matches.length === 0 ? (
              <div className="glass rounded-2xl p-8 text-center">
                <p className="font-display font-bold text-xl text-ivory">В каталоге такой записи нет</p>
                <p className="text-[13.5px] text-sub mt-1.5">
                  Попробуйте другое слово — или станьте первым, кто запишет эту мысль.
                </p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {matches.map((b, i) => (
                  <BookCard key={b.id} book={b} delay={(i % 3) * 80} />
                ))}
              </div>
            )}
          </div>
        ) : filter !== "all" ? (
          <div className="mb-8">
            {filter === "alts" && (
              <p className="text-[13px] text-sub mb-5 flex items-center gap-2">
                <BranchIcon className="w-4 h-4 text-coral-400" />
                Параллельные ветви — отдельные книги, выросшие из несогласия со страницей первоисточника.
              </p>
            )}
            {matches.length === 0 ? (
              <div className="glass rounded-2xl p-8 text-center text-[13.5px] text-sub">
                Пока пусто. Такие книги появятся, когда читатели начнут спорить.
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {matches.map((b, i) => (
                  <BookCard key={b.id} book={b} delay={(i % 3) * 80} />
                ))}
              </div>
            )}
          </div>
        ) : (
          <>
            {SECTIONS.map((s, i) => (
              <Shelf key={s.id} sectionId={s.id} books={books.filter((b) => b.sectionId === s.id)} delay={i * 60} />
            ))}
          </>
        )}
      </div>

      {/* ===== свежие страницы ===== */}
      {!loading && freshPages.length > 0 && (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 mt-6">
          <Reveal>
            <div className="flex items-center gap-3 mb-5">
              <ClockIcon className="w-5 h-5 text-ember-400" />
              <h3 className="font-display font-bold text-2xl sm:text-[26px] text-ivory tracking-tight">Свежие страницы</h3>
              <span className="h-px flex-1 bg-edge" />
            </div>
          </Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {freshPages.map(({ book, page }, i) => {
              const author = users.find((u) => u.id === page.authorId);
              const sec = sectionOf(book.sectionId);
              const num = book.pages.findIndex((p) => p.id === page.id) + 1;
              return (
                <Reveal key={page.id} delay={i * 90}>
                  <button
                    onClick={() => nav({ name: "book", bookId: book.id, pageId: page.id })}
                    className="glass rounded-2xl p-4 w-full text-left transition-all duration-300 hover:border-ember-500/40 hover:-translate-y-1 group press"
                  >
                    <div className="flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.14em]">
                      <span className="w-2 h-2 rounded-[3px]" style={{ background: sec.color }} />
                      <span className="text-dim">стр. {num} · {num === 1 ? "первоначальная мысль" : "продолжение"}</span>
                    </div>
                    <p className="font-display font-semibold text-[15px] leading-snug text-ivory mt-2 line-clamp-2">
                      {book.title}
                    </p>
                    <p className="text-[12.5px] text-sub leading-relaxed mt-1.5 line-clamp-3">{excerpt(page.text, 130)}</p>
                    <p className="text-[11.5px] text-dim font-semibold mt-3 group-hover:text-ember-300 transition-colors">
                      {author?.name ?? "Архив фонда"} · {fmtDate(page.createdAt)}
                    </p>
                  </button>
                </Reveal>
              );
            })}
          </div>
        </div>
      )}

      {/* ===== как устроено ===== */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 mt-20">
        <Reveal>
          <div className="glass rounded-2xl p-7 sm:p-10 grid md:grid-cols-3 gap-8 relative overflow-hidden">
            <div className="absolute -right-10 -bottom-14 opacity-[0.06] pointer-events-none" aria-hidden>
              <BranchIcon className="w-64 h-64 text-ember-300" />
            </div>
            <div>
              <p className="font-display font-black text-5xl text-ember-400/90 leading-none">01</p>
              <h4 className="font-display font-bold text-lg text-ivory mt-3 mb-2 tracking-tight">Записать мысль</h4>
              <p className="text-[13.5px] text-sub leading-relaxed">
                Первоначальная мысль — до 10 000 знаков, в одном из пяти отделов: религия и теология, философия,
                социология, политика, технология. Дата и автор фиксируются.
              </p>
            </div>
            <div>
              <p className="font-display font-black text-5xl text-ember-400/90 leading-none">02</p>
              <h4 className="font-display font-bold text-lg text-ivory mt-3 mb-2 tracking-tight">Дописать страницу</h4>
              <p className="text-[13.5px] text-sub leading-relaxed">
                Любую чужую мысль можно продолжить — до 5 000 знаков на страницу. Число продолжений не ограничено: ни для
                библиотеки в целом, ни для одного читателя. Текст идёт дальше, как страницы, а не как реплики.
              </p>
            </div>
            <div>
              <p className="font-display font-black text-5xl text-coral-400/90 leading-none">03</p>
              <h4 className="font-display font-bold text-lg text-ivory mt-3 mb-2 tracking-tight">Открыть ветвь</h4>
              <p className="text-[13.5px] text-sub leading-relaxed">
                Не согласны с любой страницей — создайте альтернативное мнение. Оно становится отдельной книгой в общем
                каталоге, но связь с первоисточником видна всегда: можно перейти и прочесть обе версии.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
