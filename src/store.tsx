import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { supabase, isCloud, type CloudBookRow, type CloudPageRow, type CloudProfileRow } from "./lib/supabase";
import { useT, type Lang } from "./lib/i18n";
import { seedData, DEMO_PASSWORD } from "./lib/seeds";

/* ================= типы ================= */

export const FIRST_LIMIT = 10_000;
export const CONT_LIMIT = 5_000;

export type SectionId = "theology" | "philosophy" | "sociology" | "politics" | "technology";

export interface SectionDef {
  id: SectionId;
  /** ключи словаря: заголовок отдела и шифр полки */
  labelKey: string;
  shelfKey: string;
  color: string;
  deep: string;
}

/* палитра отделов: ювелирные тона, рассчитанные на тёмный фон */
export const SECTIONS: SectionDef[] = [
  { id: "theology", labelKey: "sec.theology", shelfKey: "shelf.theology", color: "#e9b85c", deep: "#b5842e" },
  { id: "philosophy", labelKey: "sec.philosophy", shelfKey: "shelf.philosophy", color: "#a9c98f", deep: "#7a9c63" },
  { id: "sociology", labelKey: "sec.sociology", shelfKey: "shelf.sociology", color: "#e88f63", deep: "#b55f35" },
  { id: "politics", labelKey: "sec.politics", shelfKey: "shelf.politics", color: "#93abdb", deep: "#5f7fb0" },
  { id: "technology", labelKey: "sec.technology", shelfKey: "shelf.technology", color: "#74c7c0", deep: "#3e948d" },
];

export interface User {
  id: string;
  name: string;
  email: string;
  joinedAt: string;
  agreedAt: string;
}

export interface Page {
  id: string;
  authorId: string;
  text: string;
  createdAt: string;
}

export interface BranchRef {
  bookId: string;
  pageId: string;
}

export interface Book {
  id: string;
  title: string;
  sectionId: SectionId;
  authorId: string;
  createdAt: string;
  alternativeOf: BranchRef | null;
  pages: Page[];
}

export type Route =
  | { name: "catalog" }
  | { name: "book"; bookId: string; pageId?: string }
  | { name: "compose"; mode: "new" }
  | { name: "compose"; mode: "continue"; bookId: string }
  | { name: "compose"; mode: "branch"; bookId: string; pageId: string }
  | { name: "auth" }
  | { name: "profile" };

interface ToastMsg {
  id: number;
  msg: string;
  kind: "ok" | "warn";
}

/* ================= утилиты ================= */

export function uid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return "id-" + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function excerpt(text: string, len: number): string {
  const t = text.trim().replace(/\s+/g, " ");
  return t.length > len ? t.slice(0, len).replace(/[,;:\s]+$/, "") + "…" : t;
}

export function sectionOf(id: SectionId): SectionDef {
  return SECTIONS.find((s) => s.id === id) ?? SECTIONS[0];
}

/* ================= URL-роутинг: каждая мысль имеет адрес ================= */

export function routeToHash(r: Route): string {
  switch (r.name) {
    case "book":
      return `#/book/${r.bookId}${r.pageId ? `/${r.pageId}` : ""}`;
    case "compose":
      return r.mode === "new"
        ? "#/write"
        : r.mode === "continue"
        ? `#/write/${r.bookId}`
        : `#/branch/${r.bookId}/${r.pageId}`;
    case "auth":
      return "#/auth";
    case "profile":
      return "#/me";
    default:
      return "#/";
  }
}

export function parseHash(h: string): Route {
  const parts = h.replace(/^#\/?/, "").split("/").filter(Boolean);
  if (parts[0] === "book" && parts[1]) return { name: "book", bookId: parts[1], pageId: parts[2] };
  if (parts[0] === "write" && parts[1]) return { name: "compose", mode: "continue", bookId: parts[1] };
  if (parts[0] === "write") return { name: "compose", mode: "new" };
  if (parts[0] === "branch" && parts[1] && parts[2])
    return { name: "compose", mode: "branch", bookId: parts[1], pageId: parts[2] };
  if (parts[0] === "auth") return { name: "auth" };
  if (parts[0] === "me") return { name: "profile" };
  return { name: "catalog" };
}

function routeKey(r: Route): string {
  if (r.name === "book") return `book:${r.bookId}:${r.pageId ?? ""}`;
  if (r.name === "compose") return `compose:${r.mode}:${"bookId" in r ? r.bookId : ""}:${"pageId" in r ? r.pageId : ""}`;
  return r.name;
}

/** Хук маршрутизации: синхронизирует состояние с адресной строкой. */
function useRouter(): [Route, (r: Route) => void] {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));

  useEffect(() => {
    const onHash = () => {
      const parsed = parseHash(window.location.hash);
      setRoute((prev) => (routeKey(prev) === routeKey(parsed) ? prev : parsed));
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const nav = useCallback((r: Route) => {
    const h = routeToHash(r);
    if (window.location.hash !== h) {
      window.location.hash = h;
    } else {
      setRoute(r);
    }
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, []);

  return [route, nav];
}

/* ================= хранилище: интерфейс ================= */

export interface StoreCtx {
  mode: "demo" | "cloud";
  loading: boolean;
  books: Book[];
  users: User[];
  user: User | null;
  route: Route;
  nav: (r: Route) => void;
  toasts: ToastMsg[];
  toast: (msg: string, kind?: "ok" | "warn") => void;
  agreementOpen: boolean;
  openAgreement: (onAccept?: () => void) => void;
  closeAgreement: () => void;
  acceptAgreement: () => void;
  register: (name: string, email: string, password: string) => string | null;
  login: (email: string, password: string) => string | null;
  loginAs?: (userId: string) => void;
  logout: () => void;
  createBook: (d: { title: string; sectionId: SectionId; text: string; alternativeOf: BranchRef | null }) => Promise<string | null>;
  addPage: (bookId: string, text: string) => Promise<boolean>;
  requireAuth: (r: Route, msg?: string) => void;
  alternativesOf: (bookId: string) => Book[];
  originChain: (book: Book) => Book[];
}

const Ctx = createContext<StoreCtx | null>(null);

/* ================= общий каркас провайдера ================= */

interface CoreState {
  route: Route;
  nav: (r: Route) => void;
  toasts: ToastMsg[];
  toast: (msg: string, kind?: "ok" | "warn") => void;
  agreementOpen: boolean;
  openAgreement: (onAccept?: () => void) => void;
  closeAgreement: () => void;
  acceptAgreement: () => void;
  pendingRoute: { current: Route | null };
  requireAuth: (r: Route, msg?: string) => void;
}

function useCore(): CoreState {
  const { t } = useT();
  const [route, nav] = useRouter();
  const [toasts, setToasts] = useState<ToastMsg[]>([]);
  const [agreementOpen, setAgreementOpen] = useState(false);
  const pendingRoute = useRef<Route | null>(null);
  const acceptCb = useRef<(() => void) | null>(null);
  const toastId = useRef(1);

  const toast = useCallback((msg: string, kind: "ok" | "warn" = "ok") => {
    const id = toastId.current++;
    setToasts((x) => [...x, { id, msg, kind }]);
    window.setTimeout(() => setToasts((x) => x.filter((y) => y.id !== id)), 4200);
  }, []);

  const openAgreement = useCallback((onAccept?: () => void) => {
    acceptCb.current = onAccept ?? null;
    setAgreementOpen(true);
  }, []);

  const closeAgreement = useCallback(() => {
    setAgreementOpen(false);
    acceptCb.current = null;
  }, []);

  const acceptAgreement = useCallback(() => {
    acceptCb.current?.();
    setAgreementOpen(false);
    acceptCb.current = null;
  }, []);

  const requireAuth = useCallback(
    (r: Route, msg?: string) => {
      pendingRoute.current = r;
      toast(msg ?? t("toast.authNeeded"), "warn");
      nav({ name: "auth" });
    },
    [toast, nav, t]
  );

  return { route, nav, toasts, toast, agreementOpen, openAgreement, closeAgreement, acceptAgreement, pendingRoute, requireAuth };
}

/* ================= демо-режим (localStorage) ================= */

const LS_KEY = "biblioteka-myslei-v2";

interface DemoDB {
  users: User[];
  books: Book[];
  passwords: Record<string, string>; // пароли живут только в демо-режиме этого браузера
  sessionId: string | null;
  seedLang: Lang;
}

const SEED_IDS = new Set(["u1", "u2", "u3", "u4", "b1", "a1", "b2", "a2", "b3", "b4", "b5", "a3", "b6", "b7"]);

function freshDB(lang: Lang): DemoDB {
  const s = seedData(lang);
  return {
    users: s.users,
    books: s.books,
    passwords: Object.fromEntries(s.users.map((u) => [u.id, DEMO_PASSWORD])),
    sessionId: null,
    seedLang: lang,
  };
}

function loadDemoDB(lang: Lang): DemoDB {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoDB;
      if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.books)) {
        // пересеваем демо-контент при смене языка, если пользователь ничего своего не добавил
        const untouched =
          parsed.users.every((u) => SEED_IDS.has(u.id)) && parsed.books.every((b) => SEED_IDS.has(b.id));
        if (parsed.seedLang === lang || !untouched) return { ...parsed, seedLang: lang };
        return freshDB(lang);
      }
    }
  } catch {
    /* повреждённые данные — пересеваем */
  }
  return freshDB(lang);
}

function DemoProvider({ children, core }: { children: ReactNode; core: CoreState }) {
  const { lang, t } = useT();
  const [db, setDb] = useState<DemoDB>(() => loadDemoDB(lang));
  const { route, nav, toast, pendingRoute, requireAuth: coreRequireAuth } = core;

  useEffect(() => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(db));
    } catch {
      /* приватный режим — работаем без сохранения */
    }
  }, [db]);

  // смена языка интерфейса пересевает нетронутый демо-фонд (RU ↔ EN)
  useEffect(() => {
    setDb((d) => {
      if (d.seedLang === lang) return d;
      const untouched = d.users.every((u) => SEED_IDS.has(u.id)) && d.books.every((b) => SEED_IDS.has(b.id));
      if (!untouched) return { ...d, seedLang: lang };
      return freshDB(lang);
    });
  }, [lang]);

  const afterAuth = useCallback(
    (u: User, welcome: string) => {
      toast(welcome);
      const pr = pendingRoute.current;
      pendingRoute.current = null;
      nav(pr ?? { name: "catalog" });
    },
    [toast, nav, pendingRoute]
  );

  const register = useCallback(
    (name: string, email: string, password: string): string | null => {
      const em = email.trim().toLowerCase();
      if (db.users.some((u) => u.email === em)) return t("toast.emailTaken");
      const now = new Date().toISOString();
      const nu: User = { id: uid(), name: name.trim(), email: em, joinedAt: now, agreedAt: now };
      setDb((d) => ({ ...d, users: [...d.users, nu], passwords: { ...d.passwords, [nu.id]: password }, sessionId: nu.id }));
      afterAuth(nu, t("toast.welcome", nu.name.split(" ")[0]));
      return null;
    },
    [db.users, afterAuth, t]
  );

  const login = useCallback(
    (email: string, password: string): string | null => {
      const em = email.trim().toLowerCase();
      const found = db.users.find((x) => x.email === em);
      if (!found || db.passwords[found.id] !== password) return t("toast.badCredentials");
      setDb((d) => ({ ...d, sessionId: found.id }));
      afterAuth(found, t("toast.welcomeBack", found.name.split(" ")[0]));
      return null;
    },
    [db.users, db.passwords, afterAuth, t]
  );

  const loginAs = useCallback(
    (userId: string) => {
      const u = db.users.find((x) => x.id === userId);
      if (!u) return;
      setDb((d) => ({ ...d, sessionId: u.id }));
      toast(t("toast.demoLogin", u.name));
      const pr = pendingRoute.current;
      pendingRoute.current = null;
      nav(pr ?? { name: "catalog" });
    },
    [db.users, toast, nav, pendingRoute, t]
  );

  const logout = useCallback(() => {
    setDb((d) => ({ ...d, sessionId: null }));
    toast(t("toast.signedOut"));
    nav({ name: "catalog" });
  }, [toast, nav, t]);

  const createBook = useCallback(
    async (d: { title: string; sectionId: SectionId; text: string; alternativeOf: BranchRef | null }): Promise<string | null> => {
      const id = uid();
      const now = new Date().toISOString();
      const book: Book = {
        id,
        title: d.title.trim(),
        sectionId: d.sectionId,
        authorId: db.sessionId ?? "anon",
        createdAt: now,
        alternativeOf: d.alternativeOf,
        pages: [{ id: uid(), authorId: db.sessionId ?? "anon", text: d.text.trim(), createdAt: now }],
      };
      setDb((prev) => ({ ...prev, books: [book, ...prev.books] }));
      return id;
    },
    [db.sessionId]
  );

  const addPage = useCallback(
    async (bookId: string, text: string): Promise<boolean> => {
      const now = new Date().toISOString();
      setDb((prev) => ({
        ...prev,
        books: prev.books.map((bk) =>
          bk.id === bookId
            ? { ...bk, pages: [...bk.pages, { id: uid(), authorId: prev.sessionId ?? "anon", text: text.trim(), createdAt: now }] }
            : bk
        ),
      }));
      return true;
    },
    []
  );

  const user = useMemo(() => db.users.find((u) => u.id === db.sessionId) ?? null, [db]);

  const requireAuth = useCallback(
    (r: Route, msg?: string) => {
      if (user) {
        nav(r);
      } else {
        coreRequireAuth(r, msg);
      }
    },
    [user, nav, coreRequireAuth]
  );

  const alternativesOf = useCallback((bookId: string) => db.books.filter((b) => b.alternativeOf?.bookId === bookId), [db.books]);

  const originChain = useCallback(
    (book: Book): Book[] => {
      const chain: Book[] = [];
      let cur: Book | undefined = book;
      let guard = 0;
      while (cur?.alternativeOf && guard < 20) {
        cur = db.books.find((bk) => bk.id === cur?.alternativeOf?.bookId);
        if (cur) chain.push(cur);
        guard++;
      }
      return chain;
    },
    [db.books]
  );

  const value: StoreCtx = {
    mode: "demo",
    loading: false,
    books: db.books,
    users: db.users,
    user,
    route,
    nav,
    toasts: core.toasts,
    toast: core.toast,
    agreementOpen: core.agreementOpen,
    openAgreement: core.openAgreement,
    closeAgreement: core.closeAgreement,
    acceptAgreement: core.acceptAgreement,
    register,
    login,
    loginAs,
    logout,
    createBook,
    addPage,
    requireAuth,
    alternativesOf,
    originChain,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/* ================= облачный режим (Supabase) ================= */

function authErr(msg: string, t: (k: string, ...a: unknown[]) => string): string {
  const m = msg.toLowerCase();
  if (m.includes("already registered") || m.includes("already exists")) return t("toast.emailTaken");
  if (m.includes("invalid login credentials")) return t("toast.badCredentials");
  if (m.includes("email not confirmed")) return t("toast.confirmEmail");
  if (m.includes("rate limit")) return t("toast.rateLimit");
  if (m.includes("password") && (m.includes("short") || m.includes("least") || m.includes("6")))
    return t("toast.shortPassword");
  if (m.includes("invalid email") || m.includes("unable to validate email")) return t("toast.badEmail");
  if (m.includes("failed to fetch") || m.includes("network")) return t("toast.noConnection");
  return t("toast.fundError", msg);
}

function CloudProvider({ children, core }: { children: ReactNode; core: CoreState }) {
  const { t } = useT();
  const [books, setBooks] = useState<Book[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const { route, nav, toast, pendingRoute, requireAuth: coreRequireAuth } = core;
  const sb = supabase!;

  const fetchAll = useCallback(async () => {
    try {
      const [prof, bk, pg] = await Promise.all([
        sb.from("profiles").select("id,name,agreed_at,created_at"),
        sb.from("books").select("*").order("created_at", { ascending: false }),
        sb.from("pages").select("*").order("created_at", { ascending: true }),
      ]);
      const cloudUsers: User[] = (prof.data ?? []).map((p: CloudProfileRow) => ({
        id: p.id,
        name: p.name,
        email: "",
        joinedAt: p.created_at,
        agreedAt: p.agreed_at ?? p.created_at,
      }));
      const pagesByBook = new Map<string, Page[]>();
      for (const row of (pg.data ?? []) as CloudPageRow[]) {
        const arr = pagesByBook.get(row.book_id) ?? [];
        arr.push({ id: row.id, authorId: row.author_id ?? "anon", text: row.text, createdAt: row.created_at });
        pagesByBook.set(row.book_id, arr);
      }
      const cloudBooks: Book[] = ((bk.data ?? []) as CloudBookRow[]).map((row) => ({
        id: row.id,
        title: row.title,
        sectionId: (SECTIONS.find((s) => s.id === row.section_id)?.id ?? "philosophy") as SectionId,
        authorId: row.author_id ?? "anon",
        createdAt: row.created_at,
        alternativeOf:
          row.alternative_book_id && row.alternative_page_id
            ? { bookId: row.alternative_book_id, pageId: row.alternative_page_id }
            : null,
        pages: pagesByBook.get(row.id) ?? [],
      }));
      setUsers(cloudUsers);
      setBooks(cloudBooks);
    } catch {
      toast(t("toast.loadFailed"), "warn");
    } finally {
      setLoading(false);
    }
  }, [sb, toast, t]);

  const syncUser = useCallback(
    async (session: { user: { id: string; email?: string } } | null) => {
      if (!session) {
        setUser(null);
        return;
      }
      const { data } = await sb.from("profiles").select("id,name,agreed_at,created_at").eq("id", session.user.id).single();
      if (data) {
        setUser({
          id: data.id,
          name: data.name,
          email: session.user.email ?? "",
          joinedAt: data.created_at,
          agreedAt: data.agreed_at ?? data.created_at,
        });
      } else {
        await sb.from("profiles").upsert({
          id: session.user.id,
          name: session.user.email?.split("@")[0] ?? t("fb.reader"),
        });
        setUser({
          id: session.user.id,
          name: session.user.email?.split("@")[0] ?? t("fb.reader"),
          email: session.user.email ?? "",
          joinedAt: new Date().toISOString(),
          agreedAt: new Date().toISOString(),
        });
      }
    },
    [sb, t]
  );

  useEffect(() => {
    void fetchAll();
    void sb.auth.getSession().then(({ data }) => void syncUser(data.session));
    const { data: sub } = sb.auth.onAuthStateChange((_event, session) => void syncUser(session));

    const chBooks = sb
      .channel("books-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "books" }, () => void fetchAll())
      .subscribe();
    const chPages = sb
      .channel("pages-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "pages" }, () => void fetchAll())
      .subscribe();

    return () => {
      sub.subscription.unsubscribe();
      void sb.removeChannel(chBooks);
      void sb.removeChannel(chPages);
    };
  }, [sb, fetchAll, syncUser]);

  const afterAuth = useCallback(
    (welcome: string) => {
      toast(welcome);
      const pr = pendingRoute.current;
      pendingRoute.current = null;
      nav(pr ?? { name: "catalog" });
    },
    [toast, nav, pendingRoute]
  );

  const register = useCallback(
    (name: string, email: string, password: string): string | null => {
      // асинхронно, но ошибки сразу показываем через тосты
      void (async () => {
        const { data, error } = await sb.auth.signUp({ email: email.trim(), password, options: { data: { name: name.trim() } } });
        if (error) {
          toast(authErr(error.message, t), "warn");
          return;
        }
        if (data.session) {
          await sb.from("profiles").update({ agreed_at: new Date().toISOString() }).eq("id", data.user!.id);
          afterAuth(t("toast.welcome", name.trim().split(" ")[0]));
        } else {
          toast(t("toast.emailSent"), "warn");
          nav({ name: "auth" });
        }
      })();
      return null;
    },
    [sb, toast, afterAuth, nav, t]
  );

  const login = useCallback(
    (email: string, password: string): string | null => {
      void (async () => {
        const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
        if (error) {
          toast(authErr(error.message, t), "warn");
          return;
        }
        const { data } = await sb.auth.getUser();
        const nm = data.user?.email?.split("@")[0] ?? t("fb.readerLower");
        afterAuth(t("toast.welcomeBack", nm));
      })();
      return null;
    },
    [sb, toast, afterAuth, t]
  );

  const logout = useCallback(() => {
    void sb.auth.signOut();
    toast(t("toast.signedOut"));
    nav({ name: "catalog" });
  }, [sb, toast, nav, t]);

  const createBook = useCallback(
    async (d: { title: string; sectionId: SectionId; text: string; alternativeOf: BranchRef | null }): Promise<string | null> => {
      if (!user) return null;
      const { data: nb, error: eb } = await sb
        .from("books")
        .insert({
          title: d.title.trim(),
          section_id: d.sectionId,
          author_id: user.id,
          alternative_book_id: d.alternativeOf?.bookId ?? null,
          alternative_page_id: d.alternativeOf?.pageId ?? null,
        })
        .select("id")
        .single();
      if (eb || !nb) {
        toast(t("toast.writeFailed"), "warn");
        return null;
      }
      const { data: np, error: ep } = await sb
        .from("pages")
        .insert({ book_id: nb.id, author_id: user.id, text: d.text.trim() })
        .select("id,author_id,text,created_at")
        .single();
      if (ep || !np) {
        toast(t("toast.writeFailed"), "warn");
        return null;
      }
      const book: Book = {
        id: nb.id,
        title: d.title.trim(),
        sectionId: d.sectionId,
        authorId: user.id,
        createdAt: np.created_at,
        alternativeOf: d.alternativeOf,
        pages: [{ id: np.id, authorId: user.id, text: d.text.trim(), createdAt: np.created_at }],
      };
      setBooks((prev) => [book, ...prev]);
      return nb.id;
    },
    [sb, user, toast, t]
  );

  const addPage = useCallback(
    async (bookId: string, text: string): Promise<boolean> => {
      if (!user) return false;
      const { data: np, error } = await sb
        .from("pages")
        .insert({ book_id: bookId, author_id: user.id, text: text.trim() })
        .select("id,author_id,text,created_at")
        .single();
      if (error || !np) {
        toast(t("toast.pageFailed"), "warn");
        return false;
      }
      const page: Page = { id: np.id, authorId: user.id, text: np.text, createdAt: np.created_at };
      setBooks((prev) => prev.map((b) => (b.id === bookId ? { ...b, pages: [...b.pages, page] } : b)));
      return true;
    },
    [sb, user, toast, t]
  );

  const acceptAgreementCloud = useCallback(async () => {
    if (user) await sb.from("profiles").update({ agreed_at: new Date().toISOString() }).eq("id", user.id);
  }, [sb, user]);

  const requireAuth = useCallback(
    (r: Route, msg?: string) => {
      if (user) {
        nav(r);
      } else {
        coreRequireAuth(r, msg);
      }
    },
    [user, nav, coreRequireAuth]
  );

  const alternativesOf = useCallback((bookId: string) => books.filter((b) => b.alternativeOf?.bookId === bookId), [books]);

  const originChain = useCallback(
    (book: Book): Book[] => {
      const chain: Book[] = [];
      let cur: Book | undefined = book;
      let guard = 0;
      while (cur?.alternativeOf && guard < 20) {
        cur = books.find((b) => b.id === cur?.alternativeOf?.bookId);
        if (cur) chain.push(cur);
        guard++;
      }
      return chain;
    },
    [books]
  );

  const value: StoreCtx = {
    mode: "cloud",
    loading,
    books,
    users,
    user,
    route,
    nav,
    toasts: core.toasts,
    toast: core.toast,
    agreementOpen: core.agreementOpen,
    openAgreement: core.openAgreement,
    closeAgreement: core.closeAgreement,
    acceptAgreement: () => {
      core.acceptAgreement();
      void acceptAgreementCloud();
    },
    register,
    login,
    logout,
    createBook,
    addPage,
    requireAuth,
    alternativesOf,
    originChain,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/* ================= корневой провайдер ================= */

export function StoreProvider({ children }: { children: ReactNode }) {
  const core = useCore();
  return isCloud ? (
    <CloudProvider core={core}>{children}</CloudProvider>
  ) : (
    <DemoProvider core={core}>{children}</DemoProvider>
  );
}

export function useStore(): StoreCtx {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore вне StoreProvider");
  return v;
}
