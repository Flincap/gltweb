import { useState, type FormEvent } from "react";
import {
  CalendarDays,
  MapPin,
  Phone,
  Mail,
  BookOpen,
  ExternalLink,
  Megaphone,
  Play,
} from "lucide-react";
import { FaYoutube, FaTelegram } from "react-icons/fa6";
import { Eyebrow, Reveal, SlantHeader } from "../shared";
import Seo from "../Seo";
import { CONTACT_LOCATIONS, LINKS, SOCIAL_ICONS, mapsLink } from "../data";
import posterCrowd from "../assets/CROWD_poster.jpg";
import asoTeaching from "../assets/aso-teaching.jpg";
import asoReading from "../assets/aso-reading.jpg";
import asoWriting from "../assets/aso-writing.jpg";

/* ------------------------------ EVENTS ------------------------------ */

const RECURRING_EVENTS = [
  {
    tag: "Monthly",
    mark: "1st Sun",
    title: "Special Miracle Service",
    date: "First Sunday · 8:00am (WAT) at the International HQ · Last Sunday at extensions in Nigeria",
    venue: "GLT Lekki Auditorium (International Headquarters) and all extensions",
    body: "One combined service of worship, the Word, and the working of miracles. Come expectant; bring someone who needs a touch from God.",
  },
  {
    tag: "Weekly",
    mark: "Tue 6:30",
    title: "Bible Study",
    date: "Tuesdays · 6:30pm (WAT) at the HQ · Wednesdays at extensions in Nigeria",
    venue: "GLT Lekki Auditorium and online",
    body: "The Word taught with simplicity, clarity, and power. Bring your Bible, your notes, and your hunger.",
  },
];

function EventFlyer({ tag, title, mark }: { tag: string; title: string; mark: string }) {
  return (
    <div
      className="slant-bottom relative flex aspect-[4/5] w-full flex-col justify-between overflow-hidden px-7 pt-7 pb-[clamp(3.5rem,7vw,6.5rem)] text-white"
      style={{
        background:
          "linear-gradient(150deg, var(--glt-ink) 0%, var(--glt-ink-soft) 55%, var(--glt-green-deep) 130%)",
      }}
      aria-hidden
    >
      <p className="eyebrow text-[var(--glt-lime)]">{tag}</p>
      <p className="font-display pointer-events-none select-none text-[clamp(3.4rem,7vw,6rem)] leading-none text-white/10">
        {mark}
      </p>
      <div>
        <p className="font-display text-[clamp(1.5rem,2.8vw,2.2rem)] leading-none [overflow-wrap:anywhere]">
          {title}
        </p>
        <p className="eyebrow mt-4 text-white/70">GLT Church Worldwide</p>
      </div>
      <div
        className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full opacity-20"
        style={{ background: "var(--glt-green)" }}
      />
    </div>
  );
}

export function Events() {
  return (
    <>
      <Seo
        title="Events | GLT Church"
        description="What's on at GLT Church: the Special Miracle Service every first Sunday at 8:00am at the international headquarters (last Sunday at extensions in Nigeria), Bible Study on Tuesdays at 6:30pm (WAT), plus conferences and outreaches across the GLT family."
        path="/events"
      />
      <SlantHeader
        kicker="Events"
        title="What's on at GLT"
        sub="Conferences, outreaches, and special gatherings across the GLT family. Check back monthly, or follow our announcements for flyers as they drop."
      />
      <section className="mx-auto max-w-6xl space-y-16 px-5 py-20 md:py-28">
        {RECURRING_EVENTS.map((ev, i) => (
          <Reveal key={ev.title}>
            <article
              className={`grid items-center gap-8 md:grid-cols-[0.85fr_1.15fr] [&>*]:min-w-0 ${
                i % 2 ? "md:[&>*:first-child]:order-2" : ""
              }`}
            >
              <EventFlyer tag={ev.tag} title={ev.title} mark={ev.mark} />
              <div>
                <p className="eyebrow" style={{ color: "var(--glt-green)" }}>
                  {ev.tag}
                </p>
                <h2 className="font-display mt-2 text-[clamp(1.7rem,3.2vw,2.6rem)]">
                  {ev.title}
                </h2>
                <p className="mt-4 flex items-start gap-2.5 text-sm font-semibold [overflow-wrap:anywhere]">
                  <CalendarDays size={16} className="mt-0.5 shrink-0" style={{ color: "var(--glt-green)" }} aria-hidden />
                  {ev.date}
                </p>
                <p className="mt-2 flex items-start gap-2.5 text-sm text-[var(--glt-ink-soft)] [overflow-wrap:anywhere]">
                  <MapPin size={16} className="mt-0.5 shrink-0" style={{ color: "var(--glt-green)" }} aria-hidden />
                  {ev.venue}
                </p>
                <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-[var(--glt-ink-soft)]">
                  {ev.body}
                </p>
              </div>
            </article>
          </Reveal>
        ))}
        <Reveal>
          <div
            className="slant-bottom grid gap-8 p-8 text-white md:grid-cols-[1fr_auto] md:items-center md:p-12"
            style={{
              background:
                "linear-gradient(112deg, var(--glt-green-deep) 0%, var(--glt-green) 70%)",
            }}
          >
            <div>
              <p className="eyebrow mb-3 text-[var(--glt-mint)]">
                <Megaphone size={14} className="mr-2 inline" aria-hidden />
                Fresh flyers, first
              </p>
              <h2 className="font-display text-[clamp(1.6rem,3vw,2.4rem)]">
                New event flyers land in our announcements
              </h2>
              <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-white">
                Conferences, outreaches, and special gatherings are announced as
                they are released. The announcements channel is always the
                first place they land.
              </p>
            </div>
            <a
              href={LINKS.announcements}
              target="_blank"
              rel="noreferrer"
              className="btn btn-give shrink-0 self-start md:self-center"
            >
              Read announcements
            </a>
          </div>
        </Reveal>
      </section>
    </>
  );
}

/* ----------------------------- SERMONS ----------------------------- */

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

export function Sermons() {
  return (
    <>
      <Seo
        title="Sermons | GLT Church"
        description="Watch and listen to GLT Church sermons: full services on YouTube, live audio on Mixlr, message downloads on Telegram, and the Leverage daily devotional."
        path="/sermons"
      />
      <SlantHeader
        kicker="Sermons"
        title="Take the Word with you"
        sub="Perhaps you missed a Sunday and want to get caught up? Or maybe you want to share a recent service with a friend? Start here."
      />
      <section className="mx-auto max-w-7xl px-5 py-20 md:py-28">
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

/* ------------------------------ CONTACT ------------------------------ */

/**
 * Strips CR/LF and control characters and caps length before anything reaches
 * the mailto: URL. Without this, a newline in the name or subject field could
 * inject extra mail headers (cc:, bcc:) into the handoff.
 */
function clean(value: FormDataEntryValue | null, max: number) {
  return String(value ?? "")
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

/** Same, but keeps paragraph breaks for the message body. */
function cleanMultiline(value: FormDataEntryValue | null, max: number) {
  return String(value ?? "")
    .replace(/\r\n?/g, "\n")
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, " ")
    .trim()
    .slice(0, max);
}

export function Contact() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "fallback">("idle");
  const [error, setError] = useState("");
  // Bots fill every field they find; humans never see this one.
  const [trap, setTrap] = useState("");
  const [openedAt] = useState(() => Date.now());

  /** Last resort when the API is unreachable: hand off to the mail client. */
  const mailtoHandoff = (f: Record<string, string>) => {
    const subject = encodeURIComponent(
      `[Website] ${f.topic} — ${f.location} — ${f.name}`
    );
    const body = encodeURIComponent(
      `Name: ${f.name}\nEmail: ${f.email}\nPhone: ${f.phone || "-"}\nExtension: ${f.location}\nSubject: ${f.topic}\n\n${f.message}`
    );
    window.location.href = `mailto:${LINKS.email}?subject=${subject}&body=${body}`;
    setStatus("fallback");
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    // Honeypot + a minimum dwell time: cheap, no third-party script, no cookies.
    if (trap || Date.now() - openedAt < 2500) {
      setError("That didn't go through. Please try again in a moment.");
      return;
    }

    const fd = new FormData(e.currentTarget);
    const f = {
      name: clean(fd.get("name"), 80),
      email: clean(fd.get("email"), 120),
      phone: clean(fd.get("phone"), 40),
      topic: clean(fd.get("subject"), 60) || "Enquiry",
      location: clean(fd.get("location"), 80) || CONTACT_LOCATIONS[0],
      message: cleanMultiline(fd.get("message"), 4000),
    };

    if (!f.name || !f.message || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email)) {
      setError("Please check your name, email address, and message.");
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          name: f.name,
          email: f.email,
          phone: f.phone,
          subject: f.topic,
          location: f.location,
          message: f.message,
          website: trap,
          elapsed: Date.now() - openedAt,
        }),
      });

      if (res.ok) {
        setStatus("sent");
        e.currentTarget.reset();
        return;
      }

      // 4xx means the server looked at it and said no; show why.
      if (res.status >= 400 && res.status < 500) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Please check the form and try again.");
        setStatus("idle");
        return;
      }

      // 5xx or unconfigured: fall back rather than lose the message.
      mailtoHandoff(f);
    } catch {
      mailtoHandoff(f);
    }
  };
  const socials = SOCIAL_ICONS;
  return (
    <>
      <Seo
        title="Contact Us | GLT Church"
        description="Reach GLT Church in Lekki, Lagos: send a message, call +234 906 280 7057, email enquiries@glt.church, or visit the GLT Lekki Auditorium on the Lekki-Epe Expressway."
        path="/contact"
      />
      <SlantHeader
        kicker="Contact us"
        title="We'd love to hear from you"
        sub="Questions, prayer requests, testimonies, or planning a visit: reach out and the team will get back to you."
      />
      <section className="mx-auto max-w-7xl px-5 py-20 md:py-28">
        <div className="grid gap-12 lg:grid-cols-[1.15fr_1fr]">
          <Reveal>
            <div className="card-line p-8 md:p-10">
              <Eyebrow>Send a message</Eyebrow>
              <form onSubmit={submit} noValidate className="mt-6 grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="flabel" htmlFor="c-name">
                    Name
                  </label>
                  <input
                    id="c-name"
                    name="name"
                    required
                    maxLength={80}
                    className="field"
                    autoComplete="name"
                  />
                </div>
                <div>
                  <label className="flabel" htmlFor="c-email">
                    Email
                  </label>
                  <input
                    id="c-email"
                    name="email"
                    type="email"
                    required
                    maxLength={120}
                    className="field"
                    autoComplete="email"
                    inputMode="email"
                  />
                </div>
                <div>
                  <label className="flabel" htmlFor="c-phone">
                    Phone (optional)
                  </label>
                  <input
                    id="c-phone"
                    name="phone"
                    maxLength={40}
                    className="field"
                    autoComplete="tel"
                    inputMode="tel"
                  />
                </div>
                <div>
                  <label className="flabel" htmlFor="c-subject">
                    Subject
                  </label>
                  <select id="c-subject" name="subject" className="field">
                    <option>General enquiry</option>
                    <option>Planning a visit</option>
                    <option>Prayer request</option>
                    <option>Testimony</option>
                    <option>Giving</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="flabel" htmlFor="c-location">
                    Which GLT are you writing to?
                  </label>
                  <select id="c-location" name="location" className="field">
                    {CONTACT_LOCATIONS.map((loc) => (
                      <option key={loc}>{loc}</option>
                    ))}
                  </select>
                </div>

                {/* Honeypot: hidden from people, irresistible to bots. */}
                <div className="hidden" aria-hidden>
                  <label htmlFor="c-website">Leave this field empty</label>
                  <input
                    id="c-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={trap}
                    onChange={(ev) => setTrap(ev.target.value)}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="flabel" htmlFor="c-message">
                    Message
                  </label>
                  <textarea
                    id="c-message"
                    name="message"
                    rows={6}
                    required
                    maxLength={4000}
                    className="field resize-y"
                  />
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="btn btn-solid w-full sm:w-auto"
                    disabled={status === "sending"}
                  >
                    {status === "sending" ? "Sending…" : "Send message"}
                  </button>
                  {status === "sent" && (
                    <p className="mt-3 text-sm font-semibold" style={{ color: "var(--glt-green-deep)" }} role="status">
                      Thank you. Your message has reached us and we'll be in touch soon.
                    </p>
                  )}
                  {status === "fallback" && (
                    <p className="mt-3 text-sm font-semibold" style={{ color: "var(--glt-green-deep)" }} role="status">
                      Your email app has opened with the message ready to send.
                    </p>
                  )}
                  {error && (
                    <p className="mt-3 text-sm font-semibold text-[#a11b1b]" role="alert">
                      {error}
                    </p>
                  )}
                </div>
              </form>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="space-y-5">
              <div className="card-line p-8">
                <Eyebrow>Visit us</Eyebrow>
                <p className="flex gap-3 text-[15px] leading-relaxed">
                  <MapPin size={18} className="mt-1 shrink-0" style={{ color: "var(--glt-green)" }} aria-hidden />
                  <span>
                    <strong>GLT Lekki Auditorium</strong>
                    <br />
                    {LINKS.hqAddress}
                  </span>
                </p>
                <a
                  href={mapsLink(LINKS.hqAddress)}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-outline-ink mt-6"
                >
                  Open in Google Maps
                </a>
              </div>
              <div className="card-line p-8">
                <Eyebrow>Talk to us</Eyebrow>
                <p className="flex items-center gap-3 text-[15px]">
                  <Phone size={17} style={{ color: "var(--glt-green)" }} aria-hidden />
                  <a href={`tel:${LINKS.phone}`} className="font-semibold hover:underline">
                    {LINKS.phoneDisplay}
                  </a>
                </p>
                <p className="mt-3 flex items-center gap-3 text-[15px]">
                  <Mail size={17} style={{ color: "var(--glt-green)" }} aria-hidden />
                  <a href={`mailto:${LINKS.email}`} className="font-semibold hover:underline">
                    {LINKS.email}
                  </a>
                </p>
              </div>
              <div className="card-line p-8">
                <Eyebrow>Follow GLT</Eyebrow>
                <div className="flex gap-3">
                  {socials.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={s.label}
                      className="rounded-full border border-[var(--glt-line)] p-3 transition hover:bg-[var(--glt-green)] hover:text-white"
                    >
                      <s.icon size={18} aria-hidden />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
