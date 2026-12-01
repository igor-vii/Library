import type { Book, SectionId, User } from "../store";

/* ============================================================
   Demo content (localStorage mode): localised for each language.
   The library's content model is language-agnostic — these are
   sample shelves so a first visitor sees a living reading room.
   ============================================================ */

type PageTuple = [string, string, string, string];

const usersEn: Array<{ id: string; name: string; email: string; joinedAt: string }> = [
  { id: "u1", name: "Vera Lanskaya", email: "vera@mysli.library", joinedAt: "2025-11-02T10:00:00Z" },
  { id: "u2", name: "Mark Ilyin", email: "mark@mysli.library", joinedAt: "2025-11-09T10:00:00Z" },
  { id: "u3", name: "Sonya Gart", email: "sonya@mysli.library", joinedAt: "2025-11-15T10:00:00Z" },
  { id: "u4", name: "Demid Koval", email: "demid@mysli.library", joinedAt: "2025-11-21T10:00:00Z" },
];

const usersRu: Array<{ id: string; name: string; email: string; joinedAt: string }> = [
  { id: "u1", name: "Вера Ланская", email: "vera@mysli.library", joinedAt: "2025-11-02T10:00:00Z" },
  { id: "u2", name: "Марк Ильин", email: "mark@mysli.library", joinedAt: "2025-11-09T10:00:00Z" },
  { id: "u3", name: "Соня Гарт", email: "sonya@mysli.library", joinedAt: "2025-11-15T10:00:00Z" },
  { id: "u4", name: "Демид Коваль", email: "demid@mysli.library", joinedAt: "2025-11-21T10:00:00Z" },
];

type BookSpec = {
  id: string;
  title: string;
  sectionId: SectionId;
  authorId: string;
  createdAt: string;
  pages: Array<PageTuple>;
  alternativeOf?: { bookId: string; pageId: string } | null;
};

const booksEn: BookSpec[] = [
  {
    id: "b1", title: "Memory Is Not a Storehouse but a Co-author", sectionId: "philosophy", authorId: "u1", createdAt: "2025-12-04T09:14:00Z",
    pages: [
      ["b1p1", "u1", "2025-12-04T09:14:00Z",
        "We are used to thinking of memory as a warehouse: store an event — collect it when needed. But a memory is not retrieved; it is reassembled from scratch every time we return to it. To remember is to rewrite a little: to add light that was never there, remove a random passer-by, credit ourselves with a line we never actually said. Memory does not keep the past — it composes it together with us, and it does so without asking. So it is more honest to call it not an archive but a co-author: with its own handwriting, its favourite plots and its own quiet censorship."],
      ["b1p2", "u2", "2025-12-11T18:40:00Z",
        "If memory is a co-author, then every recollection is a revision by a second author — and from here follows a strange consequence: the past has no final version. We quarrel with those close to us not because someone lies, but because each memory has its own editorial style. From here, too, comes the consolation: to forgive means to allow your co-author to rewrite the scene so that it becomes liveable. Not to forget — but to reach an agreement with the one who writes together with you."],
      ["b1p3", "u3", "2026-01-08T21:05:00Z",
        "I will add a third hand to this letter. The memory-co-author has a night shift as well — sleep, where it edits with no regard for logic. A dream is a draft of a memory in which the co-author is not shy. In the morning we wake up with edits we never ordered, and for some reason we often accept them: the fear from a dream settles into the day, and the joy from a dream does too. If by day memory edits quietly, at night it writes expansively, and we read it over our own text."],
    ],
  },
  {
    id: "a1", title: "Memory Is an Archive, and That Is Its Dignity", sectionId: "philosophy", authorId: "u4", createdAt: "2026-01-15T12:30:00Z",
    pages: [
      ["a1p1", "u4", "2026-01-15T12:30:00Z",
        "I argue with Mark, and through him with Vera. If every recollection is a revision, the word “memory” loses its meaning: rewriting that preserves nothing is called fiction. I insist that at its core memory is precisely an archive — an immovable trace to which co-authorship merely attaches commentary. There are memories that are not rewritten for decades because they have nothing to add. The dignity of memory is not that it composes along with us, but that sometimes it flatly refuses to."],
    ],
    alternativeOf: { bookId: "b1", pageId: "b1p2" },
  },
  {
    id: "b2", title: "The Machine Does Not Think — It Continues", sectionId: "technology", authorId: "u2", createdAt: "2025-11-20T15:00:00Z",
    pages: [
      ["b2p1", "u2", "2025-11-20T15:00:00Z",
        "The argument about whether a machine thinks is set in the wrong place. The machine neither thinks nor pretends: it continues. You give it a beginning — and it completes it, the way one completes a phrase, a melody, a proof. Everything we call its “mind” is a continuation of our own text, reflected back at us. So the honest question is not “can a machine think” but “are we ready to read ourselves in someone else’s continuation and admit that our thought is always a joint one”."],
      ["b2p2", "u3", "2025-12-02T11:25:00Z",
        "I will carry Mark’s thought on: what we fear is not that the machine will think, but that it will continue better than we do — more evenly, more fluently, without our commas of doubt. But therein lies the lesson: a continuation does not cancel the beginning. No machine has ever posed a question to itself; the question is always ours. Which means the responsibility for every continuation is ours too, as for every word written by our hand, even in someone else’s handwriting."],
    ],
  },
  {
    id: "a2", title: "The Machine Is a Mirror, Not a Continuer", sectionId: "technology", authorId: "u1", createdAt: "2026-02-01T08:50:00Z",
    pages: [
      ["a2p1", "u1", "2026-02-01T08:50:00Z",
        "I disagree with the original thought. “Continuation” implies motion forward, but the machine does not move — it reflects. A mirror does not continue the room; it repeats it with an adjustment for the glass. When the machine’s text seems new, that novelty is a statistical slant of the reflection, not a step of thought. To call a mirror a co-author is to thank a puddle for the sunset. The question is not whether we are ready to read ourselves in someone else’s continuation; the question is whether we are mistaking the reflection for the road."],
    ],
    alternativeOf: { bookId: "b2", pageId: "b2p1" },
  },
  {
    id: "b3", title: "Silence Is Faith's First Language", sectionId: "theology", authorId: "u3", createdAt: "2026-01-03T07:45:00Z",
    pages: [
      ["b3p1", "u3", "2026-01-03T07:45:00Z",
        "Before faith learned to speak in dogmas, it was silent. Silence is not the absence of words but their condition: as a rest in a musical score is not emptiness but part of the music. Every prayer begins with a stop, and in that stop a person for the first time hears that they are addressing. Perhaps that is why the most precise words about God are apophatic, words of negation: they speak most honestly of what cannot be contained — because they do not try to contain it."],
      ["b3p2", "u1", "2026-01-19T19:10:00Z",
        "I will develop this: silence in faith is not only the beginning but also the test. The words of a prayer can be memorised; the silence before them cannot. When a tradition ossifies, it always has too many answers and too few pauses. Renewal begins not with new formulas but with a returned silence, in which the old words become questions again. So the first language of faith is also the last: what remains when all the definitions have been spoken."],
    ],
  },
  {
    id: "b4", title: "The City Finishes Writing Us", sectionId: "sociology", authorId: "u4", createdAt: "2025-12-18T16:35:00Z",
    pages: [
      ["b4p1", "u4", "2025-12-18T16:35:00Z",
        "We think we write the city: plans, facades, street names. But more often the city writes us. A well-courtyard teaches neighbours to hear each other against their will; a long avenue trains one to expect the goal to be always farther than it seems; a yard without benches announces that lingering here is not allowed. Architecture is the grammar in which we decline our everyday life, and most of its rules we learned without noticing."],
      ["b4p2", "u2", "2025-12-29T13:20:00Z",
        "I will pick this up: if the city is grammar, transport is its conjugation. A route repeated for years bends a character more reliably than any mentor: a transfer teaches patience, the ring line teaches returning, the rush hour teaches that you are not alone. So debates about transport are not debates about comfort but about which verbs the city will conjugate us with."],
      ["b4p3", "u3", "2026-01-25T17:55:00Z",
        "I will add a word about drafts. Every resident has their own draft city: cut-off courtyards, secret staircases, a bench that is not on any map. The official city is written by planners, but the real one is written by feet. And when the drafts are demolished, a person loses not a view from the window but a page of their own text. Defending an old courtyard is therefore not nostalgia but a right to one’s manuscript."],
    ],
  },
  {
    id: "b5", title: "Power Begins with the Calendar", sectionId: "politics", authorId: "u1", createdAt: "2026-01-22T10:05:00Z",
    pages: [
      ["b5p1", "u1", "2026-01-22T10:05:00Z",
        "Power is usually measured in troops and budgets, but its first technology is humbler — the calendar. Whoever sets the holidays, moves the weekends and counts the years distributes time itself, and time is the only resource that cannot be taken back. A change of reckoning is accomplished without a single shot and alters the past more deeply than any war. Whoever holds the calendar holds the frames within which everyone else negotiates meaning."],
      ["b5p2", "u4", "2026-02-05T14:40:00Z",
        "I will continue with clocks. The calendar is politics at long range; the working day is politics at close range. The eight-hour day was not a concession but a new text of power written over the old one. Every “flexible schedule” reform rewrites that text again: to whom the morning belongs, to whom the evening, who may call overtime an initiative. The struggle over time looks boring exactly until you realise that this is the struggle over life itself."],
    ],
  },
  {
    id: "a3", title: "Power Begins with the Map", sectionId: "politics", authorId: "u2", createdAt: "2026-02-10T09:30:00Z",
    pages: [
      ["a3p1", "u2", "2026-02-10T09:30:00Z",
        "With all respect to Vera’s calendar, power begins earlier — with the map. The border decides where the calendar applies at all: first they draw what is inside and what is outside, and only then agree on which hours “inside” lives by. Renaming a city outweighs any holiday, because it changes not the date but the place. The calendar distributes time, but the map distributes the very stage on which time is acted out. The stage comes before the play."],
    ],
    alternativeOf: { bookId: "b5", pageId: "b5p1" },
  },
  {
    id: "b6", title: "The Right to Boredom", sectionId: "philosophy", authorId: "u3", createdAt: "2026-02-14T20:15:00Z",
    pages: [
      ["b6p1", "u3", "2026-02-14T20:15:00Z",
        "Boredom is usually treated — with content, plans, notifications. But boredom is not a failure of attention; it is its free mode: the only state in which thought wanders without a route. Everything we call creativity begins in that emptiness, and so the war on boredom is a war on our own beginnings. The right to boredom is not the right to be lazy; it is the right to an unfilled page, without which no next page is ever written."],
    ],
  },
  {
    id: "b7", title: "The Protocol as a Constitution", sectionId: "technology", authorId: "u4", createdAt: "2025-11-28T12:00:00Z",
    pages: [
      ["b7p1", "u4", "2025-11-28T12:00:00Z",
        "We are used to looking for politics in laws and overlook it in protocols. HTTP decides who may ask and who must answer; a file format decides what survives a decade and what vanishes with its program. A protocol is a constitution nobody voted on yet billions of devices execute. And unlike constitutions, protocols change quietly — with one version, without squares or speeches."],
      ["b7p2", "u2", "2025-12-09T22:30:00Z",
        "From here follows an uncomfortable conclusion: the most important political texts of our time are written not by lawyers but by engineers, and they are read not by citizens but by compilers. If democracy is a conversation about rules, the digital world lives by rules that were never discussed aloud. So the literacy of the future is not only knowing how to read but being able to ask of a protocol: whose “must” is built into you?"],
    ],
  },
];

const booksRu: BookSpec[] = [
  {
    id: "b1", title: "Память — не хранилище, а соавтор", sectionId: "philosophy", authorId: "u1", createdAt: "2025-12-04T09:14:00Z",
    pages: [
      ["b1p1", "u1", "2025-12-04T09:14:00Z",
        "Мы привыкли думать о памяти как о складе: положил событие — забрал, когда понадобится. Но воспоминание не извлекается, а пересобирается заново каждый раз, когда мы к нему возвращаемся. Вспомнить — значит слегка переписать: добавить свет, которого не было, убрать случайного прохожего, вложить себе реплику, которую так и не сказал. Память не хранит прошлое — она его сочиняет вместе с нами, и делает это без спроса. Поэтому честнее называть её не архивом, а соавтором: у неё свой почерк, свои излюбленные сюжеты и своя тихая цензура."],
      ["b1p2", "u2", "2025-12-11T18:40:00Z",
        "Если память — соавтор, то всякое воспоминание — правка второго автора, и отсюда странное следствие: у прошлого нет окончательной версии. Мы ссоримся с близкими не потому, что кто-то лжёт, а потому что у каждой памяти свой редакторский стиль. Отсюда же и утешение: простить — значит разрешить своему соавтору переписать сцену так, чтобы в ней стало можно жить. Не забыть — а именно договориться с тем, кто пишет вместе с тобой."],
      ["b1p3", "u3", "2026-01-08T21:05:00Z",
        "Добавлю третью руку к этому письму. У памяти-соавтора есть ещё и ночная смена — сон, где она редактирует без оглядки на логику. Сновидение — черновик воспоминания, в котором соавтор не стесняется. Утром мы просыпаемся с правками, которые не заказывали, и почему-то часто принимаем их: страх из сна оседает в дне, радость из сна — тоже. Если днём память правит тихо, то ночью она пишет размашисто, и мы читаем её поверх собственного текста."],
    ],
  },
  {
    id: "a1", title: "Память — архив, и в этом её достоинство", sectionId: "philosophy", authorId: "u4", createdAt: "2026-01-15T12:30:00Z",
    pages: [
      ["a1p1", "u4", "2026-01-15T12:30:00Z",
        "Спорю с Марком, а через него — и с Верой. Если всякое воспоминание — правка, то слово «память» теряет смысл: переписывание, которое ничего не сохраняет, называется вымыслом. Я настаиваю: в основе памяти лежит именно архив — неподвижный след, к которому соавторство лишь пристраивает комментарии. Есть же воспоминания, которые не переписываются десятилетиями, потому что им нечего добавить. Достоинство памяти не в том, что она сочиняет вместе с нами, а в том, что иногда она наотрез отказывается это делать."],
    ],
    alternativeOf: { bookId: "b1", pageId: "b1p2" },
  },
  {
    id: "b2", title: "Машина не мыслит — она продолжает", sectionId: "technology", authorId: "u2", createdAt: "2025-11-20T15:00:00Z",
    pages: [
      ["b2p1", "u2", "2025-11-20T15:00:00Z",
        "Спор о том, думает ли машина, поставлен не туда. Машина не думает и не притворяется: она продолжает. Ей дают начало — и она достраивает, как достраивают фразу, мелодию, доказательство. Всё, что мы называем её «разумом», — это продолжение нашего собственного текста, отражённое обратно. Поэтому честный вопрос не «может ли машина мыслить», а «готовы ли мы читать себя в чужом продолжении и признавать, что мысль наша — всегда совместная»."],
      ["b2p2", "u3", "2025-12-02T11:25:00Z",
        "Продолжу мысль Марка: мы боимся не того, что машина подумает, а того, что она продолжит лучше нас — ровнее, складнее, без наших запятых сомнений. Но в том и урок: продолжение не отменяет начала. Ни одна машина не поставила перед собой вопрос сама; вопрос всегда наш. Значит, и ответственность за каждое продолжение — тоже наша, как за каждое слово, дописанное нашей рукой, пусть и чужим почерком."],
    ],
  },
  {
    id: "a2", title: "Машина — зеркало, а не продолжатель", sectionId: "technology", authorId: "u1", createdAt: "2026-02-01T08:50:00Z",
    pages: [
      ["a2p1", "u1", "2026-02-01T08:50:00Z",
        "Не согласна с исходной мыслью. «Продолжение» предполагает движение вперёд, а машина не движется — она отражает. Зеркало не продолжает комнату, оно её повторяет с поправкой на стекло. Когда текст машины кажется новым, новизна эта — статистический перекос отражения, а не шаг мысли. Называть зеркало соавтором — всё равно что благодарить лужу за закат. Вопрос не в том, готовы ли мы читать себя в чужом продолжении; вопрос в том, не принимаем ли мы отражение за дорогу."],
    ],
    alternativeOf: { bookId: "b2", pageId: "b2p1" },
  },
  {
    id: "b3", title: "Тишина — первый язык веры", sectionId: "theology", authorId: "u3", createdAt: "2026-01-03T07:45:00Z",
    pages: [
      ["b3p1", "u3", "2026-01-03T07:45:00Z",
        "Прежде чем вера заговорила догматами, она молчала. Тишина — не отсутствие слов, а их условие: как пауза в нотной записи — не пустота, а часть музыки. Всякая молитва начинается с остановки, и в этой остановке человек впервые слышит, что обращается. Может быть, поэтому самые точные слова о Боге — апофатические, слова-отрицания: они честнее всего говорят о том, что не вмещается, — потому что не берутся вместить."],
      ["b3p2", "u1", "2026-01-19T19:10:00Z",
        "Развиваю: тишина в вере — не только начало, но и проверка. Слова молитвы можно выучить, а молчание перед ними — нельзя. Когда традиция окостеневает, у неё всегда слишком много ответов и слишком мало пауз. Возрождение начинается не с новых формул, а с возвращённой тишины, в которой старые слова снова становятся вопросами. Так что первый язык веры — одновременно и последний: то, что остаётся, когда все определения уже сказаны."],
    ],
  },
  {
    id: "b4", title: "Город дописывает нас", sectionId: "sociology", authorId: "u4", createdAt: "2025-12-18T16:35:00Z",
    pages: [
      ["b4p1", "u4", "2025-12-18T16:35:00Z",
        "Мы думаем, что пишем город: планы, фасады, названия улиц. Но чаще город пишет нас. Двор-колодец учит соседей невольно слышать друг друга; длинный проспект приучает к тому, что цель всегда дальше, чем кажется; двор без скамеек сообщает, что задерживаться здесь не положено. Архитектура — это грамматика, в которой мы склоняем свою повседневность, и большинство её правил мы выучили, не заметив как."],
      ["b4p2", "u2", "2025-12-29T13:20:00Z",
        "Подхвачу: если город — грамматика, то транспорт — её спряжение. Маршрут, который повторяется годами, сгибает характер надёжнее любого наставника: пересадка учит терпению, кольцевая — возвращению, час пик — тому, что ты не один. Поэтому споры о транспорте — это не споры о комфорте, а споры о том, какими глаголами город будет нас спрягать."],
      ["b4p3", "u3", "2026-01-25T17:55:00Z",
        "Добавлю про черновики. У каждого жителя есть свой город-черновик: срезанные дворы, тайные лестницы, лавочка, которой нет на картах. Официальный город пишется планировщиками, а настоящий — ногами. И когда черновики сносят, человек теряет не вид из окна, а страницу собственного текста. Поэтому защита старого двора — это не ностальгия, а право на рукопись."],
    ],
  },
  {
    id: "b5", title: "Власть начинается с календаря", sectionId: "politics", authorId: "u1", createdAt: "2026-01-22T10:05:00Z",
    pages: [
      ["b5p1", "u1", "2026-01-22T10:05:00Z",
        "Власть принято измерять войсками и бюджетами, но первая её технология скромнее — календарь. Тот, кто назначает праздники, переносит выходные и отсчитывает годы, тот распределяет само время, а время — единственный ресурс, который нельзя отобрать обратно. Смена летоисчисления вершится без единого выстрела и меняет прошлое глубже любой войны. Кто держит календарь, тот держит и рамки, в которых остальные договариваются о смысле."],
      ["b5p2", "u4", "2026-02-05T14:40:00Z",
        "Продолжу про часы. Календарь — это политика на длинной дистанции, а рабочий день — политика на короткой. Восьмичасовой день был не уступкой, а новым текстом власти, написанным поверх старого. Каждая реформа «гибкого графика» переписывает этот текст заново: кому принадлежит утро, кому — вечер, кому — право назвать переработку инициативой. Борьба за время выглядит скучно ровно до тех пор, пока не осознаёшь, что это и есть борьба за жизнь."],
    ],
  },
  {
    id: "a3", title: "Власть начинается с карты", sectionId: "politics", authorId: "u2", createdAt: "2026-02-10T09:30:00Z",
    pages: [
      ["a3p1", "u2", "2026-02-10T09:30:00Z",
        "При всём уважении к календарю Веры, власть начинается раньше — с карты. Граница решает, где вообще будет действовать календарь: сначала чертят, что внутри и что снаружи, и только потом договариваются, по каким часам живёт «внутри». Переименование города сильнее любого праздника, потому что меняет не дату, а место. Календарь распределяет время, но карта распределяет саму сцену, на которой время разыгрывается. Сцена первичнее спектакля."],
    ],
    alternativeOf: { bookId: "b5", pageId: "b5p1" },
  },
  {
    id: "b6", title: "Право на скуку", sectionId: "philosophy", authorId: "u3", createdAt: "2026-02-14T20:15:00Z",
    pages: [
      ["b6p1", "u3", "2026-02-14T20:15:00Z",
        "Скуку принято лечить — контентом, планами, уведомлениями. Но скука — не сбой внимания, а его свободный режим: единственное состояние, в котором мысль бродит без маршрута. Всё, что мы называем творчеством, начинается в этой пустоте, и потому война со скукой — это война с собственными началами. Право на скуку — не право лениться, а право на незаполненную страницу, без которой не пишется ни одна следующая."],
    ],
  },
  {
    id: "b7", title: "Протокол как конституция", sectionId: "technology", authorId: "u4", createdAt: "2025-11-28T12:00:00Z",
    pages: [
      ["b7p1", "u4", "2025-11-28T12:00:00Z",
        "Мы привыкли искать политику в законах и не замечаем её в протоколах. HTTP решает, кто может спросить и кто обязан ответить; формат файла решает, что переживёт десятилетие, а что исчезнет вместе с программой. Протокол — это конституция, которую никто не голосовал, но которую исполняют миллиарды устройств. И в отличие от конституций, протоколы меняются тихо — одной версией, без площадей и речей."],
      ["b7p2", "u2", "2025-12-09T22:30:00Z",
        "Отсюда неудобный вывод: самые важные политические тексты нашего времени написаны не юристами, а инженерами, и читают их не граждане, а компиляторы. Если демократия — это разговор о правилах, то цифровой мир живёт по правилам, которые никогда не обсуждались вслух. Значит, грамотность будущего — не только уметь читать, но и уметь спрашивать у протокола: чьё «должен» в тебе зашито?"],
    ],
  },
];

function build(specs: BookSpec[], users: Array<{ id: string; name: string; email: string; joinedAt: string }>): { users: User[]; books: Book[] } {
  return {
    users: users.map((u) => ({ ...u, agreedAt: u.joinedAt })),
    books: specs.map((s) => ({
      id: s.id,
      title: s.title,
      sectionId: s.sectionId,
      authorId: s.authorId,
      createdAt: s.createdAt,
      alternativeOf: s.alternativeOf ?? null,
      pages: s.pages.map(([id, authorId, createdAt, text]) => ({ id, authorId, createdAt, text })),
    })),
  };
}

export function seedData(lang: "en" | "ru"): { users: User[]; books: Book[] } {
  return lang === "ru" ? build(booksRu, usersRu) : build(booksEn, usersEn);
}

export const DEMO_PASSWORD = "mysli2026";
