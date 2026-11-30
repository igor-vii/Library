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

/* ================= типы ================= */

export const FIRST_LIMIT = 10_000;
export const CONT_LIMIT = 5_000;

export type SectionId = "theology" | "philosophy" | "sociology" | "politics" | "technology";

export interface SectionDef {
  id: SectionId;
  label: string;
  shelf: string;
  color: string;
  deep: string;
}

/* палитра отделов: ювелирные тона, рассчитанные на тёмный фон */
export const SECTIONS: SectionDef[] = [
  { id: "theology", label: "Религия и теология", shelf: "Отдел I", color: "#e9b85c", deep: "#b5842e" },
  { id: "philosophy", label: "Философия", shelf: "Отдел II", color: "#a9c98f", deep: "#7a9c63" },
  { id: "sociology", label: "Социология", shelf: "Отдел III", color: "#e88f63", deep: "#b55f35" },
  { id: "politics", label: "Политика", shelf: "Отдел IV", color: "#93abdb", deep: "#5f7fb0" },
  { id: "technology", label: "Технология", shelf: "Отдел V", color: "#74c7c0", deep: "#3e948d" },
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

export function fmtDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" });
}

export function fmtNum(n: number): string {
  return n.toLocaleString("ru-RU");
}

export function plural(n: number, one: string, few: string, many: string): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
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

/* ================= посевные данные (демо-режим) ================= */

const seedUsers: Array<{ id: string; name: string; email: string; joinedAt: string }> = [
  { id: "u1", name: "Вера Ланская", email: "vera@mysli.library", joinedAt: "2025-11-02T10:00:00Z" },
  { id: "u2", name: "Марк Ильин", email: "mark@mysli.library", joinedAt: "2025-11-09T10:00:00Z" },
  { id: "u3", name: "Соня Гарт", email: "sonya@mysli.library", joinedAt: "2025-11-15T10:00:00Z" },
  { id: "u4", name: "Демид Коваль", email: "demid@mysli.library", joinedAt: "2025-11-21T10:00:00Z" },
];

function seedBooks(): Book[] {
  const b = (
    id: string,
    title: string,
    sectionId: SectionId,
    authorId: string,
    createdAt: string,
    pages: Array<[string, string, string, string]>,
    alternativeOf: BranchRef | null = null
  ): Book => ({
    id,
    title,
    sectionId,
    authorId,
    createdAt,
    alternativeOf,
    pages: pages.map(([pid, a, t, text]) => ({ id: pid, authorId: a, createdAt: t, text })),
  });

  return [
    b("b1", "Память — не хранилище, а соавтор", "philosophy", "u1", "2025-12-04T09:14:00Z", [
      ["b1p1", "u1", "2025-12-04T09:14:00Z",
        "Мы привыкли думать о памяти как о складе: положил событие — забрал, когда понадобится. Но воспоминание не извлекается, а пересобирается заново каждый раз, когда мы к нему возвращаемся. Вспомнить — значит слегка переписать: добавить свет, которого не было, убрать случайного прохожего, вложить себе реплику, которую так и не сказал. Память не хранит прошлое — она его сочиняет вместе с нами, и делает это без спроса. Поэтому честнее называть её не архивом, а соавтором: у неё свой почерк, свои излюбленные сюжеты и своя тихая цензура."],
      ["b1p2", "u2", "2025-12-11T18:40:00Z",
        "Если память — соавтор, то всякое воспоминание — правка второго автора, и отсюда странное следствие: у прошлого нет окончательной версии. Мы ссоримся с близкими не потому, что кто-то лжёт, а потому что у каждой памяти свой редакторский стиль. Отсюда же и утешение: простить — значит разрешить своему соавтору переписать сцену так, чтобы в ней стало можно жить. Не забыть — а именно договориться с тем, кто пишет вместе с тобой."],
      ["b1p3", "u3", "2026-01-08T21:05:00Z",
        "Добавлю третью руку к этому письму. У памяти-соавтора есть ещё и ночная смена — сон, где она редактирует без оглядки на логику. Сновидение — черновик воспоминания, в котором соавтор не стесняется. Утром мы просыпаемся с правками, которые не заказывали, и почему-то часто принимаем их: страх из сна оседает в дне, радость из сна — тоже. Если днём память правит тихо, то ночью она пишет размашисто, и мы читаем её поверх собственного текста."],
    ]),
    b("a1", "Память — архив, и в этом её достоинство", "philosophy", "u4", "2026-01-15T12:30:00Z", [
      ["a1p1", "u4", "2026-01-15T12:30:00Z",
        "Спорю с Марком, а через него — и с Верой. Если всякое воспоминание — правка, то слово «память» теряет смысл: переписывание, которое ничего не сохраняет, называется вымыслом. Я настаиваю: в основе памяти лежит именно архив — неподвижный след, к которому соавторство лишь пристраивает комментарии. Есть же воспоминания, которые не переписываются десятилетиями, потому что им нечего добавить. Достоинство памяти не в том, что она сочиняет вместе с нами, а в том, что иногда она наотрез отказывается это делать."],
    ], { bookId: "b1", pageId: "b1p2" }),
    b("b2", "Машина не мыслит — она продолжает", "technology", "u2", "2025-11-20T15:00:00Z", [
      ["b2p1", "u2", "2025-11-20T15:00:00Z",
        "Спор о том, думает ли машина, поставлен не туда. Машина не думает и не притворяется: она продолжает. Ей дают начало — и она достраивает, как достраивают фразу, мелодию, доказательство. Всё, что мы называем её «разумом», — это продолжение нашего собственного текста, отражённое обратно. Поэтому честный вопрос не «может ли машина мыслить», а «готовы ли мы читать себя в чужом продолжении и признавать, что мысль наша — всегда совместная»."],
      ["b2p2", "u3", "2025-12-02T11:25:00Z",
        "Продолжу мысль Марка: мы боимся не того, что машина подумает, а того, что она продолжит лучше нас — ровнее, складнее, без наших запятых сомнений. Но в том и урок: продолжение не отменяет начала. Ни одна машина не поставила перед собой вопрос сама; вопрос всегда наш. Значит, и ответственность за каждое продолжение — тоже наша, как за каждое слово, дописанное нашей рукой, пусть и чужим почерком."],
    ]),
    b("a2", "Машина — зеркало, а не продолжатель", "technology", "u1", "2026-02-01T08:50:00Z", [
      ["a2p1", "u1", "2026-02-01T08:50:00Z",
        "Не согласна с исходной мыслью. «Продолжение» предполагает движение вперёд, а машина не движется — она отражает. Зеркало не продолжает комнату, оно её повторяет с поправкой на стекло. Когда текст машины кажется новым, новизна эта — статистический перекос отражения, а не шаг мысли. Называть зеркало соавтором — всё равно что благодарить лужу за закат. Вопрос не в том, готовы ли мы читать себя в чужом продолжении; вопрос в том, не принимаем ли мы отражение за дорогу."],
    ], { bookId: "b2", pageId: "b2p1" }),
    b("b3", "Тишина — первый язык веры", "theology", "u3", "2026-01-03T07:45:00Z", [
      ["b3p1", "u3", "2026-01-03T07:45:00Z",
        "Прежде чем вера заговорила догматами, она молчала. Тишина — не отсутствие слов, а их условие: как пауза в нотной записи — не пустота, а часть музыки. Всякая молитва начинается с остановки, и в этой остановке человек впервые слышит, что обращается. Может быть, поэтому самые точные слова о Боге — апофатические, слова-отрицания: они честнее всего говорят о том, что не вмещается, — потому что не берутся вместить."],
      ["b3p2", "u1", "2026-01-19T19:10:00Z",
        "Развиваю: тишина в вере — не только начало, но и проверка. Слова молитвы можно выучить, а молчание перед ними — нельзя. Когда традиция окостеневает, у неё всегда слишком много ответов и слишком мало пауз. Возрождение начинается не с новых формул, а с возвращённой тишины, в которой старые слова снова становятся вопросами. Так что первый язык веры — одновременно и последний: то, что остаётся, когда все определения уже сказаны."],
    ]),
    b("b4", "Город дописывает нас", "sociology", "u4", "2025-12-18T16:35:00Z", [
      ["b4p1", "u4", "2025-12-18T16:35:00Z",
        "Мы думаем, что пишем город: планы, фасады, названия улиц. Но чаще город пишет нас. Двор-колодец учит соседей невольно слышать друг друга; длинный проспект приучает к тому, что цель всегда дальше, чем кажется; двор без скамеек сообщает, что задерживаться здесь не положено. Архитектура — это грамматика, в которой мы склоняем свою повседневность, и большинство её правил мы выучили, не заметив как."],
      ["b4p2", "u2", "2025-12-29T13:20:00Z",
        "Подхвачу: если город — грамматика, то транспорт — её спряжение. Маршрут, который повторяется годами, сгибает характер надёжнее любого наставника: пересадка учит терпению, кольцевая — возвращению, час пик — тому, что ты не один. Поэтому споры о транспорте — это не споры о комфорте, а споры о том, какими глаголами город будет нас спрягать."],
      ["b4p3", "u3", "2026-01-25T17:55:00Z",
        "Добавлю про черновики. У каждого жителя есть свой город-черновик: срезанные дворы, тайные лестницы, лавочка, которой нет на картах. Официальный город пишется планировщиками, а настоящий — ногами. И когда черновики сносят, человек теряет не вид из окна, а страницу собственного текста. Поэтому защита старого двора — это не ностальгия, а право на рукопись."],
    ]),
    b("b5", "Власть начинается с календаря", "politics", "u1", "2026-01-22T10:05:00Z", [
      ["b5p1", "u1", "2026-01-22T10:05:00Z",
        "Власть принято измерять войсками и бюджетами, но первая её технология скромнее — календарь. Тот, кто назначает праздники, переносит выходные и отсчитывает годы, тот распределяет само время, а время — единственный ресурс, который нельзя отобрать обратно. Смена летоисчисления вершится без единого выстрела и меняет прошлое глубже любой войны. Кто держит календарь, тот держит и рамки, в которых остальные договариваются о смысле."],
      ["b5p2", "u4", "2026-02-05T14:40:00Z",
        "Продолжу про часы. Календарь — это политика на длинной дистанции, а рабочий день — политика на короткой. Восьмичасовой день был не уступкой, а новым текстом власти, написанным поверх старого. Каждая реформа «гибкого графика» переписывает этот текст заново: кому принадлежит утро, кому — вечер, кому — право назвать переработку инициативой. Борьба за время выглядит скучно ровно до тех пор, пока не осознаёшь, что это и есть борьба за жизнь."],
    ]),
    b("a3", "Власть начинается с карты", "politics", "u2", "2026-02-10T09:30:00Z", [
      ["a3p1", "u2", "2026-02-10T09:30:00Z",
        "При всём уважении к календарю Веры, власть начинается раньше — с карты. Граница решает, где вообще будет действовать календарь: сначала чертят, что внутри и что снаружи, и только потом договариваются, по каким часам живёт «внутри». Переименование города сильнее любого праздника, потому что меняет не дату, а место. Календарь распределяет время, но карта распределяет саму сцену, на которой время разыгрывается. Сцена первичнее спектакля."],
    ], { bookId: "b5", pageId: "b5p1" }),
    b("b6", "Право на скуку", "philosophy", "u3", "2026-02-14T20:15:00Z", [
      ["b6p1", "u3", "2026-02-14T20:15:00Z",
        "Скуку принято лечить — контентом, планами, уведомлениями. Но скука — не сбой внимания, а его свободный режим: единственное состояние, в котором мысль бродит без маршрута. Всё, что мы называем творчеством, начинается в этой пустоте, и потому война со скукой — это война с собственными началами. Право на скуку — не право лениться, а право на незаполненную страницу, без которой не пишется ни одна следующая."],
    ]),
    b("b7", "Протокол как конституция", "technology", "u4", "2025-11-28T12:00:00Z", [
      ["b7p1", "u4", "2025-11-28T12:00:00Z",
        "Мы привыкли искать политику в законах и не замечаем её в протоколах. HTTP решает, кто может спросить и кто обязан ответить; формат файла решает, что переживёт десятилетие, а что исчезнет вместе с программой. Протокол — это конституция, которую никто не голосовал, но которую исполняют миллиарды устройств. И в отличие от конституций, протоколы меняются тихо — одной версией, без площадей и речей."],
      ["b7p2", "u2", "2025-12-09T22:30:00Z",
        "Отсюда неудобный вывод: самые важные политические тексты нашего времени написаны не юристами, а инженерами, и читают их не граждане, а компиляторы. Если демократия — это разговор о правилах, то цифровой мир живёт по правилам, которые никогда не обсуждались вслух. Значит, грамотность будущего — не только уметь читать, но и уметь спрашивать у протокола: чьё «должен» в тебе зашито?"],
    ]),
  ];
}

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
  const [route, nav] = useRouter();
  const [toasts, setToasts] = useState<ToastMsg[]>([]);
  const [agreementOpen, setAgreementOpen] = useState(false);
  const pendingRoute = useRef<Route | null>(null);
  const acceptCb = useRef<(() => void) | null>(null);
  const toastId = useRef(1);

  const toast = useCallback((msg: string, kind: "ok" | "warn" = "ok") => {
    const id = toastId.current++;
    setToasts((t) => [...t, { id, msg, kind }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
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
    (r: Route, msg = "Войдите или зарегистрируйтесь, чтобы писать в библиотеке.") => {
      // проверка подлинности выполняется провайдером; здесь только задержка маршрута
      pendingRoute.current = r;
      toast(msg, "warn");
      nav({ name: "auth" });
    },
    [toast, nav]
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
}

function loadDemoDB(): DemoDB {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoDB;
      if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.books)) return parsed;
    }
  } catch {
    /* повреждённые данные — пересеваем */
  }
  return {
    users: seedUsers.map((u) => ({ ...u, joinedAt: u.joinedAt, agreedAt: u.joinedAt })),
    books: seedBooks(),
    passwords: Object.fromEntries(seedUsers.map((u) => [u.id, "mysli2026"])),
    sessionId: null,
  };
}

function DemoProvider({ children, core }: { children: ReactNode; core: CoreState }) {
  const [db, setDb] = useState<DemoDB>(loadDemoDB);
  const { route, nav, toast, pendingRoute, requireAuth: coreRequireAuth } = core;

  useEffect(() => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(db));
    } catch {
      /* приватный режим — работаем без сохранения */
    }
  }, [db]);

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
      if (db.users.some((u) => u.email === em)) return "Этот эмаил уже зарегистрирован — войдите.";
      const now = new Date().toISOString();
      const nu: User = { id: uid(), name: name.trim(), email: em, joinedAt: now, agreedAt: now };
      setDb((d) => ({ ...d, users: [...d.users, nu], passwords: { ...d.passwords, [nu.id]: password }, sessionId: nu.id }));
      afterAuth(nu, `Добро пожаловать в читальный зал, ${nu.name.split(" ")[0]}!`);
      return null;
    },
    [db.users, afterAuth]
  );

  const login = useCallback(
    (email: string, password: string): string | null => {
      const em = email.trim().toLowerCase();
      const found = db.users.find((x) => x.email === em);
      if (!found || db.passwords[found.id] !== password) return "Неверный эмаил или пароль.";
      setDb((d) => ({ ...d, sessionId: found.id }));
      afterAuth(found, `С возвращением, ${found.name.split(" ")[0]}!`);
      return null;
    },
    [db.users, db.passwords, afterAuth]
  );

  const loginAs = useCallback(
    (userId: string) => {
      const u = db.users.find((x) => x.id === userId);
      if (!u) return;
      setDb((d) => ({ ...d, sessionId: u.id }));
      toast(`Вы вошли как ${u.name} (демо-автор)`);
      const pr = pendingRoute.current;
      pendingRoute.current = null;
      nav(pr ?? { name: "catalog" });
    },
    [db.users, toast, nav, pendingRoute]
  );

  const logout = useCallback(() => {
    setDb((d) => ({ ...d, sessionId: null }));
    toast("Вы вышли из читального зала.");
    nav({ name: "catalog" });
  }, [toast, nav]);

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

function authErrRu(msg: string): string {
  const m = msg.toLowerCase();
  if (m.includes("already registered") || m.includes("already exists")) return "Этот эмаил уже зарегистрирован — войдите.";
  if (m.includes("invalid login credentials")) return "Неверный эмаил или пароль.";
  if (m.includes("email not confirmed")) return "Подтвердите эмаил по письму — затем войдите снова.";
  if (m.includes("rate limit")) return "Слишком много попыток — подождите минуту и попробуйте снова.";
  if (m.includes("password") && (m.includes("short") || m.includes("least") || m.includes("6")))
    return "Пароль — не меньше 6 знаков.";
  if (m.includes("invalid email") || m.includes("unable to validate email")) return "Похоже, в эмайле опечатка.";
  if (m.includes("failed to fetch") || m.includes("network")) return "Нет связи с фондом — проверьте интернет.";
  return `Фонд ответил ошибкой: ${msg}`;
}

function CloudProvider({ children, core }: { children: ReactNode; core: CoreState }) {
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
      toast("Не удалось загрузить фонд — обновите страницу.", "warn");
    } finally {
      setLoading(false);
    }
  }, [sb, toast]);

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
          name: session.user.email?.split("@")[0] ?? "Читатель",
        });
        setUser({
          id: session.user.id,
          name: session.user.email?.split("@")[0] ?? "Читатель",
          email: session.user.email ?? "",
          joinedAt: new Date().toISOString(),
          agreedAt: new Date().toISOString(),
        });
      }
    },
    [sb]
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
          toast(authErrRu(error.message), "warn");
          return;
        }
        if (data.session) {
          await sb.from("profiles").update({ agreed_at: new Date().toISOString() }).eq("id", data.user!.id);
          afterAuth(`Добро пожаловать в читальный зал, ${name.trim().split(" ")[0]}!`);
        } else {
          toast("Мы отправили письмо для подтверждения эмаила — подтвердите и войдите.", "warn");
          nav({ name: "auth" });
        }
      })();
      return null;
    },
    [sb, toast, afterAuth, nav]
  );

  const login = useCallback(
    (email: string, password: string): string | null => {
      void (async () => {
        const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
        if (error) {
          toast(authErrRu(error.message), "warn");
          return;
        }
        const { data } = await sb.auth.getUser();
        const nm = data.user?.email?.split("@")[0] ?? "читатель";
        afterAuth(`С возвращением, ${nm}!`);
      })();
      return null;
    },
    [sb, toast, afterAuth]
  );

  const logout = useCallback(() => {
    void sb.auth.signOut();
    toast("Вы вышли из читального зала.");
    nav({ name: "catalog" });
  }, [sb, toast, nav]);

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
        toast("Фонд не принял запись — попробуйте ещё раз.", "warn");
        return null;
      }
      const { data: np, error: ep } = await sb
        .from("pages")
        .insert({ book_id: nb.id, author_id: user.id, text: d.text.trim() })
        .select("id,author_id,text,created_at")
        .single();
      if (ep || !np) {
        toast("Фонд не принял запись — попробуйте ещё раз.", "warn");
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
    [sb, user, toast]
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
        toast("Фонд не принял страницу — попробуйте ещё раз.", "warn");
        return false;
      }
      const page: Page = { id: np.id, authorId: user.id, text: np.text, createdAt: np.created_at };
      setBooks((prev) => prev.map((b) => (b.id === bookId ? { ...b, pages: [...b.pages, page] } : b)));
      return true;
    },
    [sb, user, toast]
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
