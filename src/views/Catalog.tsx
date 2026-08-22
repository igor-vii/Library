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
import { Reveal, CountUp } from "../components/Chrome";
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
        className="spine-book relative block w-full rounded-t-[5px] rounded-b-[2px] text-left"
        style={{
          height: h,
          background: `linear-gradient(105deg, ${sec.deep} 0%, ${sec.color} 26%, ${sec.color} 78%, ${sec.deep} 100%)`,
          boxShadow: "inset 0 2px 0 rgba(255,255,255,0.25), inset -4px 0 8px rgba(0,0,0,0.35), 0 12px 22px -10px rgba(0,0,0,0.7)",
        }}
        aria-label={`Читать: ${book.title}`}
      >
        <span className="absolute top-2 left-1/2 -translate-x-1/2 w-[70%] h-[3px] rounded-full bg-ink-950/25" />
        <span
          className="spine absolute inset-x-0 top-7 bottom-7 px-1.5 flex flex-col items-center justify-between overflow-hidden font-display text-ink-950"
        >
          <span className="text-[12.5px] font-bold leading-[1.25] max-h-[68%] overflow-hidden text-center">
            {book.title}
          </span>
          <span className="text-[9.5px] font-semibold uppercase tracking-wide opacity-75">
            {author?.name.split(" ").pop() ?? "—"}
          </span>
        </span>
        <span className="absolute bottom-2 left-1/2 -translate-x-1/2 w-[70%] h-[3px] rounded-full bg-ink-950/25" />
        {isAlt && (
          <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-clay-500 text-paper grid place-items-center shadow-md">
            <BranchIcon className="w-3.5 h-3.5" />
          </span>
        )}
      </button>

      {/* карточка-формуляр при наведении */}
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-64 pointer-events-none opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 z-30">
        <div className="paper-card rounded-sm p-3.5 text-inklet">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em]" style={{ color: sec.deep }}>
            {sec.label}
            {isAlt && <span className="text-clay-500"> · альтернатива</span>}
          </p>
          <p className="font-display font-bold text-[14.5px] leading-snug mt-1">{book.title}</p>
          <p className="text-[11.5px] mt-1.5 font-medium text-inklet/70">
            {author?.name} · {fmtDate(book.createdAt)}
          </p>
          <p className="text-[11.5px] font-medium text-inklet/70">
            {pages} {plural(pages, "страница", "страницы", "страниц")} · {fmtNum(chars)} знаков
            {alts > 0 && <> · ветвей: {alts}</>}
          </p>
        </div>
        <div className="w-3 h-3 paper-card rotate-45 mx-auto -mt-1.5" />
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
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-sm text-[11px] font-bold uppercase tracking-[0.16em] text-ink-950"
              style={{ background: `linear-gradient(120deg, ${sec.color}, ${sec.deep})` }}
            >
              {sec.shelf}
            </span>
            <h3 className="font-display font-bold text-2xl sm:text-[27px] text-mist">{sec.label}</h3>
          </div>
          <p className="text-[12px] text-dim font-medium shrink-0 hidden sm:block">
            {sorted.length} {plural(sorted.length, "книга", "книги", "книг")}
          </p>
        </div>

        <div className="relative pl-1 pr-3 pb-0 overflow-x-auto">
          {sorted.length === 0 ? (
            <div className="h-40 rounded-sm border border-dashed border-ink-600 grid place-items-center mb-1">
              <button
                onClick={() => requireAuth({ name: "compose", mode: "new" })}
                className="text-[13.5px] text-fog hover:text-brass-300 transition-colors font-medium inline-flex items-center gap-2"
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
                className="shrink-0 w-14 h-36 rounded-t-[5px] border-2 border-dashed border-ink-600 text-dim hover:text-brass-300 hover:border-brass-500/60 transition-all duration-300 grid place-items-center self-end hover:h-40"
                title="Добавить мысль на эту полку"
              >
                <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none">
                  <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            </div>
          )}
          {/* доска полки */}
          <div
            className="h-[13px] rounded-[3px] -mx-1"
            style={{
              background: "linear-gradient(180deg,#5a4527 0%,#3c2d18 45%,#241a0e 100%)",
              boxShadow: "0 10px 22px -8px rgba(0,0,0,0.8), inset 0 1px 0 rgba(232,201,135,0.35)",
            }}
          />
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

  return (
    <Reveal delay={delay}>
      <button
        onClick={() => nav({ name: "book", bookId: book.id })}
        className="paper-card rounded-sm p-5 text-left w-full transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_26px_50px_-18px_rgba(0,0,0,0.8)] group"
      >
        <div className="flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.15em]">
          <span style={{ color: sec.deep }}>{sec.label}</span>
          {isAlt && (
            <span className="inline-flex items-center gap-1 text-clay-500">
              <BranchIcon className="w-3 h-3" /> альтернатива
            </span>
          )}
        </div>
        <h4 className="font-display font-bold text-[19px] leading-snug mt-2 text-inklet group-hover:text-ink-700 transition-colors">
          {book.title}
        </h4>
        <p className="text-[13px] leading-relaxed text-inklet/70 mt-2">{excerpt(first?.text ?? "", 150)}</p>
        <div className="flex items-center gap-3 mt-4 text-[11.5px] font-semibold text-inklet/60">
          <span>{author?.name}</span>
          <span className="w-1 h-1 rounded-full bg-inklet/30" />
          <span>{fmtDate(book.createdAt)}</span>
          <span className="ml-auto inline-flex items-center gap-1.5 text-brass-600">
            читать <ArrowIcon className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
          </span>
        </div>
      </button>
    </Reveal>
  );
}

/* ================= главная ================= */

export function Catalog() {
  const { books, users, requireAuth, nav } = useStore();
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
    const authors = new Set(books.flatMap((b) => [b.authorId, ...b.pages.map((p) => p.authorId)])).size;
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
      {/* ===== заглавие-формуляр ===== */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 sm:pt-16 pb-10">
        <div className="grid lg:grid-cols-[1.5fr_1fr] gap-10 items-end">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-[0.3em] text-brass-400 mb-5 flex items-center gap-3">
              <span className="h-px w-10 bg-brass-500/60" />
              вольное книгохранилище · вход свободный
            </p>
            <h1 className="font-display font-black text-mist leading-[0.98] text-[15vw] sm:text-6xl lg:text-[76px]">
              <span className="mask-line"><span>Библиотека</span></span>
              <span className="mask-line">
                <span style={{ animationDelay: "0.12s" }} className="italic text-brass-400 font-bold">
                  Мыслей
                </span>
              </span>
            </h1>
            <p className="mt-6 text-[15px] sm:text-base text-fog leading-relaxed max-w-xl">
              Здесь мысль не заканчивается автором. Каждая книга — это первоначальная мысль, к которой{" "}
              <em className="text-mist not-italic font-semibold">любой читатель дописывает страницы</em>. А там, где вы не
              согласны, — открывается <span className="text-clay-400 font-semibold">параллельная ветвь</span>: отдельная
              книга со ссылкой на первоисточник.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                onClick={() => requireAuth({ name: "compose", mode: "new" })}
                className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-sm bg-brass-500 text-ink-950 font-bold text-[13.5px] uppercase tracking-wide transition-all duration-300 hover:bg-brass-300 hover:shadow-[0_14px_30px_-10px_rgba(194,154,63,0.55)] active:scale-[0.98]"
              >
                <QuillIcon className="w-4.5 h-4.5" />
                Записать мысль
                <ArrowIcon className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </button>
              <a
                href="#shelves"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-sm border border-ink-600 text-fog font-bold text-[13.5px] uppercase tracking-wide transition-all duration-300 hover:border-brass-500/60 hover:text-brass-300"
              >
                К полкам
              </a>
            </div>
          </div>

          {/* абонементная карточка */}
          <Reveal delay={150}>
            <div className="paper-card rounded-sm p-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 opacity-[0.12]" aria-hidden>
                <svg viewBox="0 0 100 100" fill="none">
                  <circle cx="50" cy="50" r="38" stroke="#22301f" strokeWidth="3" strokeDasharray="6 5" />
                  <path d="M50 22v28l20 12" stroke="#22301f" strokeWidth="3" strokeLinecap="round" />
                </svg>
              </div>
              <p className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-inklet/50 mb-3">
                Учётная карточка фонда
              </p>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3.5">
                <div>
                  <dt className="text-[11px] font-semibold text-inklet/55">книг в фонде</dt>
                  <dd className="font-display font-black text-[30px] leading-none text-inklet">
                    <CountUp value={books.length} />
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold text-inklet/55">страниц дописано</dt>
                  <dd className="font-display font-black text-[30px] leading-none text-inklet">
                    <CountUp value={stats.pages} />
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold text-inklet/55">ветвей несогласия</dt>
                  <dd className="font-display font-black text-[30px] leading-none text-clay-500">
                    <CountUp value={stats.branches} />
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold text-inklet/55">знаков написано</dt>
                  <dd className="font-display font-black text-[30px] leading-none text-inklet">
                    <CountUp value={stats.chars} />
                  </dd>
                </div>
              </dl>
              <p className="mt-4 pt-3 border-t border-inklet/15 text-[11.5px] text-inklet/60 font-medium">
                авторов и продолжателей — {stats.authors} · первоначальная мысль до {fmtNum(10000)} знаков, каждое
                продолжение до {fmtNum(5000)} · число продолжений не ограничено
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
              <SearchIcon className="w-4.5 h-4.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-dim group-focus-within:text-brass-400 transition-colors" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Искать по мыслям, авторам и страницам…"
                className="w-full pl-10 pr-4 py-3 rounded-sm bg-ink-800/80 border border-ink-600 focus:border-brass-500/70 text-[14px] text-mist placeholder:text-dim transition-colors duration-300"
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
                  className={`px-3.5 py-2.5 rounded-sm text-[12px] font-bold uppercase tracking-wide transition-all duration-300 border ${
                    filter === val
                      ? "bg-mist text-ink-950 border-mist"
                      : "border-ink-600 text-fog hover:text-mist hover:border-fog"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </Reveal>

        {searching ? (
          <div className="mb-8">
            <p className="text-[13px] text-fog mb-5">
              Найдено: <strong className="text-mist">{matches.length}</strong>{" "}
              {plural(matches.length, "книга", "книги", "книг")} по запросу «{query.trim()}»
            </p>
            {matches.length === 0 ? (
              <div className="paper-card rounded-sm p-8 text-center">
                <p className="font-display font-bold text-xl text-inklet">В каталоге такой записи нет</p>
                <p className="text-[13.5px] text-inklet/65 mt-1.5">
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
        ) : filter === "alts" ? (
          <div className="mb-8">
            <p className="text-[13px] text-fog mb-5 flex items-center gap-2">
              <BranchIcon className="w-4 h-4 text-clay-400" />
              Параллельные ветви — отдельные книги, выросшие из несогласия со страницей первоисточника.
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {matches.map((b, i) => (
                <BookCard key={b.id} book={b} delay={(i % 3) * 80} />
              ))}
            </div>
          </div>
        ) : filter === "origins" ? (
          <div className="mb-8">
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {matches.map((b, i) => (
                <BookCard key={b.id} book={b} delay={(i % 3) * 80} />
              ))}
            </div>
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
      <div className="max-w-6xl mx-auto px-4 sm:px-6 mt-6">
        <Reveal>
          <div className="flex items-center gap-3 mb-5">
            <ClockIcon className="w-5 h-5 text-brass-400" />
            <h3 className="font-display font-bold text-2xl sm:text-[26px] text-mist">Свежие страницы</h3>
            <span className="h-px flex-1 bg-ink-700" />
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
                  className="w-full text-left rounded-sm border border-ink-700 bg-ink-800/60 p-4 hover:border-brass-500/50 hover:bg-ink-800 transition-all duration-300 hover:-translate-y-1 group"
                >
                  <div className="flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.14em]">
                    <span className="w-2 h-2 rounded-[2px]" style={{ background: sec.color }} />
                    <span className="text-fog">стр. {num} · {num === 1 ? "первоначальная мысль" : "продолжение"}</span>
                  </div>
                  <p className="font-display font-semibold text-[15px] leading-snug text-mist mt-2 line-clamp-2">
                    {book.title}
                  </p>
                  <p className="text-[12.5px] text-fog leading-relaxed mt-1.5 line-clamp-3">{excerpt(page.text, 130)}</p>
                  <p className="text-[11.5px] text-dim font-semibold mt-3 group-hover:text-brass-300 transition-colors">
                    {author?.name} · {fmtDate(page.createdAt)}
                  </p>
                </button>
              </Reveal>
            );
          })}
        </div>
      </div>

      {/* ===== как устроено ===== */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 mt-20">
        <Reveal>
          <div className="rounded-sm border border-ink-700 bg-ink-800/40 p-7 sm:p-10 grid md:grid-cols-3 gap-8 relative overflow-hidden">
            <div className="absolute -right-10 -bottom-14 opacity-[0.07] pointer-events-none" aria-hidden>
              <BranchIcon className="w-64 h-64 text-brass-300" />
            </div>
            <div>
              <p className="font-display font-black text-5xl text-brass-400/90 leading-none">01</p>
              <h4 className="font-display font-bold text-lg text-mist mt-3 mb-2">Записать мысль</h4>
              <p className="text-[13.5px] text-fog leading-relaxed">
                Первоначальная мысль — до 10 000 знаков, в одном из пяти отделов: религия и теология, философия,
                социология, политика, технология. Дата и автор фиксируются.
              </p>
            </div>
            <div>
              <p className="font-display font-black text-5xl text-brass-400/90 leading-none">02</p>
              <h4 className="font-display font-bold text-lg text-mist mt-3 mb-2">Дописать страницу</h4>
              <p className="text-[13.5px] text-fog leading-relaxed">
                Любую чужую мысль можно продолжить — до 5 000 знаков на страницу. Число продолжений не ограничено: ни для
                библиотеки в целом, ни для одного читателя. Текст идёт дальше, как страницы, а не как реплики.
              </p>
            </div>
            <div>
              <p className="font-display font-black text-5xl text-clay-400/90 leading-none">03</p>
              <h4 className="font-display font-bold text-lg text-mist mt-3 mb-2">Открыть ветвь</h4>
              <p className="text-[13.5px] text-fog leading-relaxed">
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
