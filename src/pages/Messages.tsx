import { useEffect, useState } from "react";
import { BookOpen, ExternalLink, Play, Search } from "lucide-react";
import { FaYoutube, FaTelegram } from "react-icons/fa6";
import { Eyebrow, Reveal, SlantHeader } from "../shared";
import Seo from "../Seo";
import { LINKS, TEACHING_SERIES } from "../data";
import {
  fetchMessages,
  fetchNames,
  yearOptions,
  type Filters,
  type Message,
} from "../lib/library";
import MessageRow from "./MessageRow";
import posterCrowd from "../assets/CROWD_poster.jpg";
import asoTeaching from "../assets/aso-teaching.jpg";
import asoReading from "../assets/aso-reading.jpg";
import asoWriting from "../assets/aso-writing.jpg";

/* ----------------------------- LIBRARY ----------------------------- */

const NO_FILTERS: Filters = { search: "", speaker: "", year: "", category: "" };

type Loaded = {
  /** The request these messages answer, so stale answers are never shown. */
  key: string;
  items: Message[];
  page: number;
  totalPages: number;
  total: number;
};

function Library() {
  const [filters, setFilters] = useState(NO_FILTERS);
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [failedKey, setFailedKey] = useState("");
  const [more, setMore] = useState<"idle" | "loading" | "failed">("idle");
  const [speakers, setSpeakers] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);

  const search = filters.search.trim();
  const { speaker, year, category } = filters;
  const key = JSON.stringify([search, speaker, year, category, attempt]);
  const current = loaded?.key === key ? loaded : null;
  const failed = failedKey === key;
  const loading = !current && !failed;
  const filtered = Boolean(search || speaker || year || category);

  // First page, and again whenever a filter changes. Typing waits a moment.
  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(
      () => {
        fetchMessages(1, { search, speaker, year, category }, controller.signal)
          .then((res) => {
            setLoaded({
              key,
              items: res.data,
              page: 1,
              totalPages: res.totalPages,
              total: res.totalMessages,
            });
            setMore("idle");
          })
          .catch(() => {
            if (!controller.signal.aborted) setFailedKey(key);
          });
      },
      search ? 400 : 0
    );
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [key, search, speaker, year, category]);

  // Filter choices. If these fail the list still works, so stay quiet.
  useEffect(() => {
    const controller = new AbortController();
    fetchNames("speakers", controller.signal).then(setSpeakers).catch(() => undefined);
    fetchNames("categories", controller.signal).then(setCategories).catch(() => undefined);
    return () => controller.abort();
  }, []);

  const loadMore = async () => {
    if (!current) return;
    setMore("loading");
    try {
      const res = await fetchMessages(current.page + 1, { search, speaker, year, category });
      setLoaded((prev) => {
        if (prev?.key !== key) return prev; // filters changed meanwhile
        // A message uploaded while someone is reading shifts the pages by one.
        const seen = new Set(prev.items.map((m) => m.id));
        return {
          ...prev,
          items: [...prev.items, ...res.data.filter((m) => !seen.has(m.id))],
          page: res.currentPage,
          totalPages: res.totalPages,
          total: res.totalMessages,
        };
      });
      setMore("idle");
    } catch {
      setMore("failed");
    }
  };

  const set = (change: Partial<Filters>) => setFilters((f) => ({ ...f, ...change }));

  const chip = (active: boolean) =>
    `shrink-0 whitespace-nowrap border px-4 py-2.5 text-[13px] font-bold transition ${
      active
        ? "border-[var(--glt-green)] bg-[var(--glt-green)] text-white"
        : "border-[var(--glt-line)] bg-white text-[var(--glt-ink-soft)] hover:border-[var(--glt-green)] hover:text-[var(--glt-green-deep)]"
    }`;

  return (
    <section className="mx-auto max-w-7xl px-5 pt-10 md:pt-14" aria-label="Message library">
      <form role="search" aria-label="Search messages" onSubmit={(e) => e.preventDefault()}>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-[1fr_15rem_10rem]">
          <div className="relative col-span-2 lg:col-span-1">
            <Search
              size={19}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2"
              style={{ color: "var(--glt-green)" }}
              aria-hidden
            />
            <label htmlFor="m-search" className="sr-only">
              Search by title
            </label>
            <input
              id="m-search"
              type="search"
              enterKeyHint="search"
              value={filters.search}
              maxLength={120}
              onChange={(e) => set({ search: e.target.value })}
              placeholder="Search by title"
              className="field h-[52px] !pl-12 !text-base"
            />
          </div>
          <label htmlFor="m-speaker" className="sr-only">
            Minister
          </label>
          <select
            id="m-speaker"
            value={speaker}
            onChange={(e) => set({ speaker: e.target.value })}
            className="field h-[52px] min-w-0 cursor-pointer truncate !py-0 !text-base font-semibold"
          >
            <option value="">All ministers</option>
            {speakers.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <label htmlFor="m-year" className="sr-only">
            Year
          </label>
          <select
            id="m-year"
            value={year}
            onChange={(e) => set({ year: e.target.value })}
            className="field h-[52px] min-w-0 cursor-pointer !py-0 !text-base font-semibold"
          >
            <option value="">All years</option>
            {yearOptions().map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
        </div>

        {categories.length > 0 && (
          <div
            role="group"
            aria-label="Category"
            className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-2 lg:mx-0 lg:flex-wrap lg:px-0"
          >
            {["", ...categories].map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={category === c}
                onClick={() => set({ category: c })}
                className={chip(category === c)}
              >
                {c || "Everything"}
              </button>
            ))}
          </div>
        )}
      </form>

      <p
        className="mt-5 flex min-h-6 items-center gap-4 text-sm font-semibold text-[var(--glt-ink-soft)]"
        aria-live="polite"
      >
        {loading && "Loading messages…"}
        {current &&
          `${current.total.toLocaleString("en-GB")} ${current.total === 1 ? "message" : "messages"}`}
        {filtered && !loading && (
          <button
            type="button"
            onClick={() => setFilters(NO_FILTERS)}
            className="font-bold text-[var(--glt-green-deep)] underline underline-offset-4"
          >
            Clear
          </button>
        )}
      </p>

      {loading && (
        <ul className="mt-4 grid animate-pulse gap-4 lg:grid-cols-2" aria-hidden>
          {Array.from({ length: 8 }, (_, i) => (
            <li key={i} className="card-line p-5">
              <div
                className="h-5 bg-[var(--glt-leaf)]"
                style={{ width: `${75 - ((i * 17) % 35)}%` }}
              />
              <div className="mt-3 h-3.5 w-44 bg-[var(--glt-leaf)]" />
              <div className="mt-2 h-3.5 w-32 bg-[var(--glt-leaf)]" />
            </li>
          ))}
        </ul>
      )}

      {failed && (
        <div className="card-line mt-4 p-8" role="alert">
          <p className="font-display text-2xl">The messages did not load</p>
          <p className="mt-3 text-[15px] text-[var(--glt-ink-soft)]">
            Please try again, or watch on YouTube below.
          </p>
          <button
            type="button"
            className="btn btn-solid mt-6"
            onClick={() => setAttempt((n) => n + 1)}
          >
            Try again
          </button>
        </div>
      )}

      {current && current.items.length === 0 && (
        <div className="card-line mt-4 p-8">
          <p className="font-display text-2xl">No messages match that yet</p>
          <button
            type="button"
            className="btn btn-solid mt-6"
            onClick={() => setFilters(NO_FILTERS)}
          >
            Show every message
          </button>
        </div>
      )}

      {current && current.items.length > 0 && (
        <>
          <ul className="mt-4 grid gap-4 lg:grid-cols-2 [&>*]:min-w-0">
            {current.items.map((m) => (
              <li key={m.id}>
                <MessageRow message={m} />
              </li>
            ))}
          </ul>
          {current.page < current.totalPages && (
            <div className="mt-8 text-center">
              <button
                type="button"
                className="btn btn-solid w-full sm:w-auto"
                disabled={more === "loading"}
                onClick={() => void loadMore()}
              >
                {more === "loading" ? "Loading…" : "Load more messages"}
              </button>
              {more === "failed" && (
                <p className="mt-3 text-sm font-semibold text-[#a11b1b]" role="alert">
                  That did not load. Please try again.
                </p>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}

/* ------------------------------ SERIES ------------------------------ */

function SeriesList() {
  return (
    <section className="mx-auto max-w-7xl px-5 pt-20 md:pt-24">
      <Reveal>
        <Eyebrow>On YouTube</Eyebrow>
        <h2 className="font-display text-[clamp(1.7rem,3vw,2.5rem)]">Watch the series</h2>
      </Reveal>
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {TEACHING_SERIES.map((s, i) => (
          <Reveal key={s.href} delay={i * 90} className="h-full">
            <a
              href={s.href}
              target="_blank"
              rel="noreferrer"
              className="card-line group flex h-full flex-col transition hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(14,21,12,0.12)]"
            >
              <span className="block overflow-hidden bg-[var(--glt-ink)]">
                <img
                  src={`https://i.ytimg.com/vi/${s.videoId}/hqdefault.jpg`}
                  alt=""
                  loading="lazy"
                  width={480}
                  height={270}
                  className="aspect-video w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                />
              </span>
              <span className="flex flex-1 flex-col p-6">
                <span className="font-display text-xl">{s.title}</span>
                <span className="mt-2.5 flex-1 text-sm leading-relaxed text-[var(--glt-ink-soft)]">
                  {s.desc}
                </span>
                <span
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em]"
                  style={{ color: "var(--glt-green-deep)" }}
                >
                  Watch series <ExternalLink size={13} aria-hidden />
                </span>
              </span>
            </a>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ----------------------------- MESSAGES ----------------------------- */

const PLATFORMS = [
  {
    icon: FaYoutube,
    name: "YouTube",
    desc: "Full services, sermons, and special programs on GLT Church Worldwide.",
    href: LINKS.youtube,
    cta: "Watch on YouTube",
  },
  {
    icon: Play,
    name: "Mixlr Live Audio",
    desc: "Join every service live in audio, wherever you are in the world.",
    href: LINKS.mixlr,
    cta: "Listen live",
  },
  {
    icon: FaTelegram,
    name: "Telegram Messages",
    desc: "Download messages and stay connected to the Word on the go.",
    href: LINKS.telegram,
    cta: "Open Telegram",
  },
];

export default function Messages() {
  return (
    <>
      <Seo
        title="Messages | GLT Church"
        description="Search, download and share messages from Apostle Segun Obadje, Pastor Funke Obadje and other ministers at GLT Church. New messages are added regularly."
        path="/messages"
      />
      <SlantHeader
        kicker="Messages"
        title="Take the Word with you"
        sub="Perhaps you missed a Sunday and want to get caught up? Or maybe you want to share a message with a friend? Search, download and share here."
      />
      <Library />
      <SeriesList />
      <section className="mx-auto max-w-7xl px-5 pb-20 pt-20 md:pb-28 md:pt-24">
        <div className="grid items-center gap-12 lg:grid-cols-[1.2fr_1fr]">
          <Reveal>
            <a
              href={LINKS.youtube}
              target="_blank"
              rel="noreferrer"
              className="group relative block overflow-hidden"
              aria-label="Watch last Sunday's service on YouTube"
            >
              <img
                src={posterCrowd}
                alt="GLT Church congregation in worship"
                className="aspect-video w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                loading="lazy"
                width={1280}
                height={720}
              />
              <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
              <span className="absolute inset-0 flex items-center justify-center">
                <span
                  className="flex h-20 w-20 items-center justify-center rounded-full text-white shadow-2xl transition group-hover:scale-110"
                  style={{ background: "var(--glt-green)" }}
                >
                  <Play size={30} className="ml-1" fill="currentColor" aria-hidden />
                </span>
              </span>
              <span className="absolute bottom-5 left-6 right-6 text-white">
                <span className="eyebrow text-[var(--glt-lime)]">Catch up</span>
                <span className="font-display block text-2xl md:text-3xl">
                  Watch last Sunday's service
                </span>
              </span>
            </a>
          </Reveal>
          <Reveal delay={120}>
            <Eyebrow>Missed a Sunday?</Eyebrow>
            <h2 className="font-display text-[clamp(1.7rem,3vw,2.5rem)] [overflow-wrap:break-word]">
              Get caught up,
              <br />
              then pass it on
            </h2>
            <p className="mt-5 text-[15.5px] leading-[1.85] text-[var(--glt-ink-soft)]">
              Every service is available to watch, listen to, and share. The
              same Word that is transforming lives in the auditorium is one tap
              away, anywhere on earth.
            </p>
          </Reveal>
        </div>

        {/* The Word being taught */}
        <div className="mt-20 grid items-center gap-12 lg:grid-cols-[1fr_1.2fr]">
          <Reveal>
            <Eyebrow>Hear the Word</Eyebrow>
            <h2 className="font-display text-[clamp(1.7rem,3vw,2.5rem)] [overflow-wrap:break-word]">
              Taught with simplicity
              <br />
              and clarity
            </h2>
            <p className="mt-5 text-[15.5px] leading-[1.85] text-[var(--glt-ink-soft)]">
              Apostle Segun Obadje teaches the New Creation Realities in Christ
              Jesus, stressing emphatically the integrity of God's Word by the
              power of the Holy Spirit.
            </p>
          </Reveal>
          <Reveal delay={120}>
            <div className="grid grid-cols-2 items-start gap-4 md:gap-6">
              <img
                src={asoTeaching}
                alt="Apostle Segun Obadje teaching with an open Bible and a microphone"
                className="aspect-[4/5] w-full object-cover"
                loading="lazy"
                width={1080}
                height={1350}
              />
              <img
                src={asoReading}
                alt="Apostle Segun Obadje ministering from the Bible"
                className="mt-8 aspect-[4/5] w-full object-cover md:mt-14"
                loading="lazy"
                width={1080}
                height={1350}
              />
            </div>
          </Reveal>
        </div>

        <Reveal>
          <div
            className="slant-bottom mt-20 grid text-white md:grid-cols-[0.8fr_1.2fr]"
            style={{
              background:
                "linear-gradient(112deg, var(--glt-green-deep) 0%, var(--glt-green) 70%)",
            }}
          >
            <img
              src={asoWriting}
              alt="Apostle Segun Obadje writing in a notebook at his desk"
              className="aspect-[4/3] h-full w-full object-cover md:aspect-auto md:max-h-[460px]"
              loading="lazy"
              width={1080}
              height={1080}
            />
            <div className="self-center p-8 pb-16 md:p-12 md:pb-20">
              <p className="eyebrow mb-3 text-[var(--glt-mint)]">
                <BookOpen size={14} className="mr-2 inline" aria-hidden />
                Daily devotional
              </p>
              <h2 className="font-display text-[clamp(1.6rem,3vw,2.4rem)]">
                Leverage Daily Devotional
              </h2>
              <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-white">
                Start your day in the Word. Read today's Leverage devotional on
                Telegram.
              </p>
              <a
                href={LINKS.leverage}
                target="_blank"
                rel="noreferrer"
                className="btn btn-give mt-7"
              >
                Read today's Leverage
              </a>
            </div>
          </div>
        </Reveal>

        <div className="mt-16 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {PLATFORMS.map((p, i) => (
            <Reveal key={p.name} delay={i * 90} className="h-full">
              <a
                href={p.href}
                target="_blank"
                rel="noreferrer"
                className="card-line group flex h-full flex-col p-7 transition hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(14,21,12,0.12)]"
              >
                <p.icon size={26} style={{ color: "var(--glt-green)" }} aria-hidden />
                <h3 className="font-display mt-4 text-xl">{p.name}</h3>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[var(--glt-ink-soft)]">
                  {p.desc}
                </p>
                <span
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em]"
                  style={{ color: "var(--glt-green-deep)" }}
                >
                  {p.cta} <ExternalLink size={13} aria-hidden />
                </span>
              </a>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
