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

export const SECTIONS: SectionDef[] = [
  { id: "theology", label: "Религия и теология", shelf: "Отдел I", color: "#c29a3f", deep: "#8a6a1f" },
  { id: "philosophy", label: "Философия", shelf: "Отдел II", color: "#8fa98f", deep: "#5d7a5d" },
  { id: "sociology", label: "Социология", shelf: "Отдел III", color: "#c67b5e", deep: "#8e4f38" },
  { id: "politics", label: "Политика", shelf: "Отдел IV", color: "#7c93a8", deep: "#4c6377" },
  { id: "technology", label: "Технология", shelf: "Отдел V", color: "#5fa8a0", deep: "#37736c" },
];

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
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

interface DB {
  users: User[];
  books: Book[];
  sessionId: string | null;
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

/* ================= посевные данные ================= */

function seedDB(): DB {
  const users: User[] = [
    { id: "u1", name: "Вера Ланская", email: "vera@mysli.library", password: "mysli2026", joinedAt: "2025-11-02T10:00:00Z", agreedAt: "2025-11-02T10:00:00Z" },
    { id: "u2", name: "Марк Ильин", email: "mark@mysli.library", password: "mysli2026", joinedAt: "2025-11-09T10:00:00Z", agreedAt: "2025-11-09T10:00:00Z" },
    { id: "u3", name: "Соня Гарт", email: "sonya@mysli.library", password: "mysli2026", joinedAt: "2025-11-15T10:00:00Z", agreedAt: "2025-11-15T10:00:00Z" },
    { id: "u4", name: "Демид Коваль", email: "demid@mysli.library", password: "mysli2026", joinedAt: "2025-11-21T10:00:00Z", agreedAt: "2025-11-21T10:00:00Z" },
  ];

  const books: Book[] = [
    {
      id: "b1",
      title: "Память — не хранилище, а соавтор",
      sectionId: "philosophy",
      authorId: "u1",
      createdAt: "2025-12-04T09:14:00Z",
      alternativeOf: null,
      pages: [
        {
          id: "b1p1",
          authorId: "u1",
          createdAt: "2025-12-04T09:14:00Z",
          text: "Мы привыкли думать о памяти как о складе: положил событие — забрал, когда понадобится. Но воспоминание не извлекается, а пересобирается заново каждый раз, когда мы к нему возвращаемся. Вспомнить — значит слегка переписать: добавить свет, которого не было, убрать случайного прохожего, вложить себе реплику, которую так и не сказал. Память не хранит прошлое — она его сочиняет вместе с нами, и делает это без спроса. Поэтому честнее называть её не архивом, а соавтором: у неё свой почерк, свои излюбленные сюжеты и своя тихая цензура.",
        },
        {
          id: "b1p2",
          authorId: "u2",
          createdAt: "2025-12-11T18:40:00Z",
          text: "Если память — соавтор, то всякое воспоминание — правка второго автора, и отсюда странное следствие: у прошлого нет окончательной версии. Мы ссоримся с близкими не потому, что кто-то лжёт, а потому что у каждой памяти свой редакторский стиль. Отсюда же и утешение: простить — значит разрешить своему соавтору переписать сцену так, чтобы в ней стало можно жить. Не забыть — а именно договориться с тем, кто пишет вместе с тобой.",
        },
        {
          id: "b1p3",
          authorId: "u3",
          createdAt: "2026-01-08T21:05:00Z",
          text: "Добавлю третью руку к этому письму. У памяти-соавтора есть ещё и ночная смена — сон, где она редактирует без оглядки на логику. Сновидение — черновик воспоминания, в котором соавтор не стесняется. Утром мы просыпаемся с правками, которые не заказывали, и почему-то часто принимаем их: страх из сна оседает в дне, радость из сна — тоже. Если днём память правит тихо, то ночью она пишет размашисто, и мы читаем её поверх собственного текста.",
        },
      ],
    },
    {
      id: "a1",
      title: "Память — архив, и в этом её достоинство",
      sectionId: "philosophy",
      authorId: "u4",
      createdAt: "2026-01-15T12:30:00Z",
      alternativeOf: { bookId: "b1", pageId: "b1p2" },
      pages: [
        {
          id: "a1p1",
          authorId: "u4",
          createdAt: "2026-01-15T12:30:00Z",
          text: "Спорю с Марком, а через него — и с Верой. Если всякое воспоминание — правка, то слово «память» теряет смысл: переписывание, которое ничего не сохраняет, называется вымыслом. Я настаиваю: в основе памяти лежит именно архив — неподвижный след, к которому соавторство лишь пристраивает комментарии. Есть же воспоминания, которые не переписываются десятилетиями, потому что им нечего добавить. Достоинство памяти не в том, что она сочиняет вместе с нами, а в том, что иногда она наотрез отказывается это делать.",
        },
      ],
    },
    {
      id: "b2",
      title: "Машина не мыслит — она продолжает",
      sectionId: "technology",
      authorId: "u2",
      createdAt: "2025-11-20T15:00:00Z",
      alternativeOf: null,
      pages: [
        {
          id: "b2p1",
          authorId: "u2",
          createdAt: "2025-11-20T15:00:00Z",
          text: "Спор о том, думает ли машина, поставлен не туда. Машина не думает и не притворяется: она продолжает. Ей дают начало — и она достраивает, как достраивают фразу, мелодию, доказательство. Всё, что мы называем её «разумом», — это продолжение нашего собственного текста, отражённое обратно. Поэтому честный вопрос не «может ли машина мыслить», а «готовы ли мы читать себя в чужом продолжении и признавать, что мысль наша — всегда совместная».",
        },
        {
          id: "b2p2",
          authorId: "u3",
          createdAt: "2025-12-02T11:25:00Z",
          text: "Продолжу мысль Марка: мы боимся не того, что машина подумает, а того, что она продолжит лучше нас — ровнее, складнее, без наших запятых сомнений. Но в том и урок: продолжение не отменяет начала. Ни одна машина не поставила перед собой вопрос сама; вопрос всегда наш. Значит, и ответственность за каждое продолжение — тоже наша, как за каждое слово, дописанное нашей рукой, пусть и чужим почерком.",
        },
      ],
    },
    {
      id: "a2",
      title: "Машина — зеркало, а не продолжатель",
      sectionId: "technology",
      authorId: "u1",
      createdAt: "2026-02-01T08:50:00Z",
      alternativeOf: { bookId: "b2", pageId: "b2p1" },
      pages: [
        {
          id: "a2p1",
          authorId: "u1",
          createdAt: "2026-02-01T08:50:00Z",
          text: "Не согласна с исходной мыслью. «Продолжение» предполагает движение вперёд, а машина не движется — она отражает. Зеркало не продолжает комнату, оно её повторяет с поправкой на стекло. Когда текст машины кажется новым, новизна эта — статистический перекос отражения, а не шаг мысли. Называть зеркало соавтором — всё равно что благодарить лужу за закат. Вопрос не в том, готовы ли мы читать себя в чужом продолжении; вопрос в том, не принимаем ли мы отражение за дорогу.",
        },
      ],
    },
    {
      id: "b3",
      title: "Тишина — первый язык веры",
      sectionId: "theology",
      authorId: "u3",
      createdAt: "2026-01-03T07:45:00Z",
      alternativeOf: null,
      pages: [
        {
          id: "b3p1",
          authorId: "u3",
          createdAt: "2026-01-03T07:45:00Z",
          text: "Прежде чем вера заговорила догматами, она молчала. Тишина — не отсутствие слов, а их условие: как пауза в нотной записи — не пустота, а часть музыки. Всякая молитва начинается с остановки, и в этой остановке человек впервые слышит, что обращается. Может быть, поэтому самые точные слова о Боге — апофатические, слова-отрицания: они честнее всего говорят о том, что не вмещается, — потому что не берутся вместить.",
        },
        {
          id: "b3p2",
          authorId: "u1",
          createdAt: "2026-01-19T19:10:00Z",
          text: "Развиваю: тишина в вере — не только начало, но и проверка. Слова молитвы можно выучить, а молчание перед ними — нельзя. Когда традиция окостеневает, у неё всегда слишком много ответов и слишком мало пауз. Возрождение начинается не с новых формул, а с возвращённой тишины, в которой старые слова снова становятся вопросами. Так что первый язык веры — одновременно и последний: то, что остаётся, когда все определения уже сказаны.",
        },
      ],
    },
    {
      id: "b4",
      title: "Город дописывает нас",
      sectionId: "sociology",
      authorId: "u4",
      createdAt: "2025-12-18T16:35:00Z",
      alternativeOf: null,
      pages: [
        {
          id: "b4p1",
          authorId: "u4",
          createdAt: "2025-12-18T16:35:00Z",
          text: "Мы думаем, что пишем город: планы, фасады, названия улиц. Но чаще город пишет нас. Двор-колодец учит соседей невольно слышать друг друга; длинный проспект приучает к тому, что цель всегда дальше, чем кажется; двор без скамеек сообщает, что задерживаться здесь не положено. Архитектура — это грамматика, в которой мы склоняем свою повседневность, и большинство её правил мы выучили, не заметив как.",
        },
        {
          id: "b4p2",
          authorId: "u2",
          createdAt: "2025-12-29T13:20:00Z",
          text: "Подхвачу: если город — грамматика, то транспорт — её спряжение. Маршрут, который повторяется годами, сгибает характер надёжнее любого наставника: пересадка учит терпению, кольцевая — возвращению, час пик — тому, что ты не один. Поэтому споры о транспорте — это не споры о комфорте, а споры о том, какими глаголами город будет нас спрягать.",
        },
        {
          id: "b4p3",
          authorId: "u3",
          createdAt: "2026-01-25T17:55:00Z",
          text: "Добавлю про черновики. У каждого жителя есть свой город-черновик: срезанные дворы, тайные лестницы, лавочка, которой нет на картах. Официальный город пишется планировщиками, а настоящий — ногами. И когда черновики сносят, человек теряет не вид из окна, а страницу собственного текста. Поэтому защита старого двора — это не ностальгия, а право на рукопись.",
        },
      ],
    },
    {
      id: "b5",
      title: "Власть начинается с календаря",
      sectionId: "politics",
      authorId: "u1",
      createdAt: "2026-01-22T10:05:00Z",
      alternativeOf: null,
      pages: [
        {
          id: "b5p1",
          authorId: "u1",
          createdAt: "2026-01-22T10:05:00Z",
          text: "Власть принято измерять войсками и бюджетами, но первая её технология скромнее — календарь. Тот, кто назначает праздники, переносит выходные и отсчитывает годы, тот распределяет само время, а время — единственный ресурс, который нельзя отобрать обратно. Смена летоисчисления вершится без единого выстрела и меняет прошлое глубже любой войны. Кто держит календарь, тот держит и рамки, в которых остальные договариваются о смысле.",
        },
        {
          id: "b5p2",
          authorId: "u4",
          createdAt: "2026-02-05T14:40:00Z",
          text: "Продолжу про часы. Календарь — это политика на длинной дистанции, а рабочий день — политика на короткой. Восьмичасовой день был не уступкой, а новым текстом власти, написанным поверх старого. Каждая реформа «гибкого графика» переписывает этот текст заново: кому принадлежит утро, кому — вечер, кому — право назвать переработку инициативой. Борьба за время выглядит скучно ровно до тех пор, пока не осознаёшь, что это и есть борьба за жизнь.",
        },
      ],
    },
    {
      id: "a3",
      title: "Власть начинается с карты",
      sectionId: "politics",
      authorId: "u2",
      createdAt: "2026-02-10T09:30:00Z",
      alternativeOf: { bookId: "b5", pageId: "b5p1" },
      pages: [
        {
          id: "a3p1",
          authorId: "u2",
          createdAt: "2026-02-10T09:30:00Z",
          text: "При всём уважении к календарю Веры, власть начинается раньше — с карты. Граница решает, где вообще будет действовать календарь: сначала чертят, что внутри и что снаружи, и только потом договариваются, по каким часам живёт «внутри». Переименование города сильнее любого праздника, потому что меняет не дату, а место. Календарь распределяет время, но карта распределяет саму сцену, на которой время разыгрывается. Сцена первичнее спектакля.",
        },
      ],
    },
    {
      id: "b6",
      title: "Право на скуку",
      sectionId: "philosophy",
      authorId: "u3",
      createdAt: "2026-02-14T20:15:00Z",
      alternativeOf: null,
      pages: [
        {
          id: "b6p1",
          authorId: "u3",
          createdAt: "2026-02-14T20:15:00Z",
          text: "Скуку принято лечить — контентом, планами, уведомлениями. Но скука — не сбой внимания, а его свободный режим: единственное состояние, в котором мысль бродит без маршрута. Всё, что мы называем творчеством, начинается в этой пустоте, и потому война со скукой — это война с собственными началами. Право на скуку — не право лениться, а право на незаполненную страницу, без которой не пишется ни одна следующая.",
        },
      ],
    },
    {
      id: "b7",
      title: "Протокол как конституция",
      sectionId: "technology",
      authorId: "u4",
      createdAt: "2025-11-28T12:00:00Z",
      alternativeOf: null,
      pages: [
        {
          id: "b7p1",
          authorId: "u4",
          createdAt: "2025-11-28T12:00:00Z",
          text: "Мы привыкли искать политику в законах и не замечаем её в протоколах. HTTP решает, кто может спросить и кто обязан ответить; формат файла решает, что переживёт десятилетие, а что исчезнет вместе с программой. Протокол — это конституция, которую никто не голосовал, но которую исполняют миллиарды устройств. И в отличие от конституций, протоколы меняются тихо — одной версией, без площадей и речей.",
        },
        {
          id: "b7p2",
          authorId: "u2",
          createdAt: "2025-12-09T22:30:00Z",
          text: "Отсюда неудобный вывод: самые важные политические тексты нашего времени написаны не юристами, а инженерами, и читают их не граждане, а компиляторы. Если демократия — это разговор о правилах, то цифровой мир живёт по правилам, которые никогда не обсуждались вслух. Значит, грамотность будущего — не только уметь читать, но и уметь спрашивать у протокола: чьё «должен» в тебе зашито?",
        },
      ],
    },
  ];

  return { users, books, sessionId: null };
}

/* ================= хранилище ================= */

const LS_KEY = "biblioteka-myslei-v1";

function loadDB(): DB {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DB;
      if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.books)) return parsed;
    }
  } catch {
    /* повреждённые данные — пересеваем */
  }
  return seedDB();
}

/* ================= контекст ================= */

interface StoreCtx {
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
  loginAs: (userId: string) => void;
  logout: () => void;
  createBook: (d: { title: string; sectionId: SectionId; text: string; alternativeOf: BranchRef | null }) => string;
  addPage: (bookId: string, text: string) => void;
  requireAuth: (r: Route, msg?: string) => void;
  alternativesOf: (bookId: string) => Book[];
  originChain: (book: Book) => Book[];
}

const Ctx = createContext<StoreCtx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<DB>(loadDB);
  const [route, setRoute] = useState<Route>({ name: "catalog" });
  const [toasts, setToasts] = useState<ToastMsg[]>([]);
  const [agreementOpen, setAgreementOpen] = useState(false);
  const pendingRoute = useRef<Route | null>(null);
  const acceptCb = useRef<(() => void) | null>(null);
  const toastId = useRef(1);

  useEffect(() => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(db));
    } catch {
      /* приватный режим — работаем без сохранения */
    }
  }, [db]);

  const toast = useCallback((msg: string, kind: "ok" | "warn" = "ok") => {
    const id = toastId.current++;
    setToasts((t) => [...t, { id, msg, kind }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);

  const nav = useCallback((r: Route) => {
    setRoute(r);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, []);

  const user = useMemo(() => db.users.find((u) => u.id === db.sessionId) ?? null, [db]);

  const register = useCallback(
    (name: string, email: string, password: string): string | null => {
      const em = email.trim().toLowerCase();
      if (db.users.some((u) => u.email === em)) return "Этот эмаил уже зарегистрирован — войдите.";
      const now = new Date().toISOString();
      const nu: User = { id: uid(), name: name.trim(), email: em, password, joinedAt: now, agreedAt: now };
      setDb((d) => ({ ...d, users: [...d.users, nu], sessionId: nu.id }));
      toast(`Добро пожаловать в читальный зал, ${nu.name.split(" ")[0]}!`);
      const pr = pendingRoute.current;
      pendingRoute.current = null;
      nav(pr ?? { name: "catalog" });
      return null;
    },
    [db.users, nav, toast]
  );

  const login = useCallback(
    (email: string, password: string): string | null => {
      const em = email.trim().toLowerCase();
      const u = db.users.find((x) => x.email === em);
      if (!u) return "Пользователь с таким эмайлом не найден.";
      if (u.password !== password) return "Неверный пароль.";
      setDb((d) => ({ ...d, sessionId: u.id }));
      toast(`С возвращением, ${u.name.split(" ")[0]}!`);
      const pr = pendingRoute.current;
      pendingRoute.current = null;
      nav(pr ?? { name: "catalog" });
      return null;
    },
    [db.users, nav, toast]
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
    [db.users, nav, toast]
  );

  const logout = useCallback(() => {
    setDb((d) => ({ ...d, sessionId: null }));
    toast("Вы вышли из читального зала.");
    nav({ name: "catalog" });
  }, [nav, toast]);

  const createBook = useCallback(
    (d: { title: string; sectionId: SectionId; text: string; alternativeOf: BranchRef | null }): string => {
      const id = uid();
      const now = new Date().toISOString();
      const book: Book = {
        id,
        title: d.title.trim(),
        sectionId: d.sectionId,
        authorId: user?.id ?? "anon",
        createdAt: now,
        alternativeOf: d.alternativeOf,
        pages: [{ id: uid(), authorId: user?.id ?? "anon", text: d.text.trim(), createdAt: now }],
      };
      setDb((prev) => ({ ...prev, books: [book, ...prev.books] }));
      return id;
    },
    [user]
  );

  const addPage = useCallback(
    (bookId: string, text: string) => {
      const now = new Date().toISOString();
      setDb((prev) => ({
        ...prev,
        books: prev.books.map((b) =>
          b.id === bookId
            ? { ...b, pages: [...b.pages, { id: uid(), authorId: user?.id ?? "anon", text: text.trim(), createdAt: now }] }
            : b
        ),
      }));
    },
    [user]
  );

  const requireAuth = useCallback(
    (r: Route, msg = "Войдите или зарегистрируйтесь, чтобы писать в библиотеку.") => {
      if (user) {
        nav(r);
      } else {
        pendingRoute.current = r;
        toast(msg, "warn");
        nav({ name: "auth" });
      }
    },
    [user, nav, toast]
  );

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

  const alternativesOf = useCallback(
    (bookId: string) => db.books.filter((b) => b.alternativeOf?.bookId === bookId),
    [db.books]
  );

  const originChain = useCallback(
    (book: Book): Book[] => {
      const chain: Book[] = [];
      let cur: Book | undefined = book;
      let guard = 0;
      while (cur?.alternativeOf && guard < 20) {
        cur = db.books.find((b) => b.id === cur?.alternativeOf?.bookId);
        if (cur) chain.push(cur);
        guard++;
      }
      return chain;
    },
    [db.books]
  );

  const value: StoreCtx = {
    books: db.books,
    users: db.users,
    user,
    route,
    nav,
    toasts,
    toast,
    agreementOpen,
    openAgreement,
    closeAgreement,
    acceptAgreement,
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

export function useStore(): StoreCtx {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore вне StoreProvider");
  return v;
}
