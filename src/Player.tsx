import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { Link } from "react-router-dom";
import { LoaderCircle, Pause, Play, RotateCcw, RotateCw, X } from "lucide-react";
import { audioUrl, type Message } from "./lib/library";
import { PlayerContext, clock, savePosition, savedPosition } from "./lib/player";

const SPEEDS = [1, 1.25, 1.5, 2];

/**
 * One audio player for the whole site. It sits outside the pages, so a message
 * keeps playing while people move around.
 */
export function PlayerProvider({ children }: { children: ReactNode }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [message, setMessage] = useState<Message | null>(null);
  const [playing, setPlaying] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [failed, setFailed] = useState(false);
  const [speed, setSpeed] = useState(1);
  const lastSaved = useRef(0);

  const start = useCallback(() => {
    // Refused when the phone wants another tap first. The bar then shows Play.
    audio.current?.play().catch(() => setWaiting(false));
  }, []);

  const toggle = useCallback(
    (m: Message) => {
      const el = audio.current;
      const src = audioUrl(m);
      if (!el || !src) return;
      if (message?.id === m.id && !failed) {
        if (el.paused) start();
        else el.pause();
        return;
      }
      if (message && el.currentTime > 5) savePosition(message, el.currentTime);
      setMessage(m);
      setFailed(false);
      setWaiting(true);
      el.src = src;
      el.defaultPlaybackRate = speed;
      el.playbackRate = speed;
      start();
    },
    [message, failed, speed, start]
  );

  const skip = useCallback((by: number) => {
    const el = audio.current;
    if (!el || !Number.isFinite(el.duration)) return;
    el.currentTime = Math.min(Math.max(0, el.currentTime + by), el.duration - 1);
  }, []);

  const close = () => {
    const el = audio.current;
    if (el && message) {
      if (el.currentTime > 5) savePosition(message, el.currentTime);
      el.pause();
      el.removeAttribute("src");
      el.load();
    }
    setMessage(null);
    setPlaying(false);
    setWaiting(false);
  };

  const nextSpeed = () => {
    const value = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length];
    setSpeed(value);
    if (audio.current) {
      audio.current.defaultPlaybackRate = value;
      audio.current.playbackRate = value;
    }
  };

  // Title and buttons on the phone's lock screen.
  useEffect(() => {
    if (!("mediaSession" in navigator) || !message) return;
    const session = navigator.mediaSession;
    session.metadata = new MediaMetadata({
      title: message.title,
      artist: message.speaker,
      album: "GLT Church",
      artwork: message.imageUrl ? [{ src: message.imageUrl }] : [],
    });
    const actions: [MediaSessionAction, () => void][] = [
      ["play", start],
      ["pause", () => audio.current?.pause()],
      ["seekbackward", () => skip(-15)],
      ["seekforward", () => skip(30)],
    ];
    for (const [name, run] of actions) {
      try {
        session.setActionHandler(name, run);
      } catch {
        /* this browser does not know that button */
      }
    }
    return () => {
      session.metadata = null;
    };
  }, [message, skip, start]);

  const value = useMemo(() => ({ message, playing, toggle }), [message, playing, toggle]);

  return (
    <PlayerContext.Provider value={value}>
      {children}
      <audio
        ref={audio}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPlaying={() => setWaiting(false)}
        onWaiting={() => setWaiting(true)}
        onPause={(e) => {
          setPlaying(false);
          setWaiting(false);
          if (message && e.currentTarget.currentTime > 5 && !e.currentTarget.ended)
            savePosition(message, e.currentTarget.currentTime);
        }}
        onLoadedMetadata={(e) => {
          const at = message ? savedPosition(message.id) : 0;
          if (at > 10 && at < e.currentTarget.duration - 30) e.currentTarget.currentTime = at;
        }}
        onTimeUpdate={(e) => {
          const now = Date.now();
          const { currentTime } = e.currentTarget;
          if (message && currentTime > 5 && now - lastSaved.current > 5000) {
            lastSaved.current = now;
            savePosition(message, currentTime);
          }
        }}
        onEnded={() => {
          setPlaying(false);
          if (message) savePosition(message, 0, true);
        }}
        onError={(e) => {
          if (!e.currentTarget.getAttribute("src")) return; // closed on purpose
          setFailed(true);
          setPlaying(false);
          setWaiting(false);
        }}
      />
      {message && (
        <>
          {/* Keeps the end of the footer clear of the bar. */}
          <div className="h-[136px] bg-[var(--glt-ink)] md:h-[92px]" aria-hidden />
          <section
            aria-label="Audio player"
            className="fixed inset-x-0 bottom-0 z-40 bg-[var(--glt-ink)] text-white shadow-[0_-10px_30px_rgba(14,21,12,0.3)]"
            style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
          >
            <SeekBar key={message.id} audio={audio} fallback={(message.duration ?? 0) * 60} />
            <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-5 pb-3 pt-3 md:grid-cols-[1fr_auto_1fr] md:pb-4">
              <Link to={`/messages/${message.id}`} state={{ message }} className="min-w-0">
                <span className="block truncate text-[15px] font-bold">{message.title}</span>
                <span className="block truncate text-[13px] text-white/75" aria-live="polite">
                  {failed
                    ? "This did not play. Check your network and try again."
                    : message.speaker}
                </span>
              </Link>
              <button
                type="button"
                onClick={close}
                aria-label="Close player"
                className="-mr-2 flex h-11 w-11 items-center justify-center text-white/75 hover:text-white md:order-3 md:justify-self-end"
              >
                <X size={20} aria-hidden />
              </button>
              <div className="col-span-2 flex items-center justify-between md:order-2 md:col-span-1 md:gap-5">
                <span className="hidden w-14 md:block" aria-hidden />
                <button
                  type="button"
                  onClick={() => skip(-15)}
                  aria-label="Back 15 seconds"
                  className="flex h-12 w-14 items-center justify-center gap-1 text-xs font-bold hover:text-[var(--glt-lime)]"
                >
                  <RotateCcw size={19} aria-hidden /> 15
                </button>
                <button
                  type="button"
                  onClick={() => toggle(message)}
                  aria-label={playing ? "Pause" : "Play"}
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--glt-lime)] text-[var(--glt-ink)] transition hover:scale-105"
                >
                  {waiting ? (
                    <LoaderCircle size={22} className="animate-spin" aria-hidden />
                  ) : playing ? (
                    <Pause size={21} fill="currentColor" aria-hidden />
                  ) : (
                    <Play size={21} fill="currentColor" className="ml-0.5" aria-hidden />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => skip(30)}
                  aria-label="Forward 30 seconds"
                  className="flex h-12 w-14 items-center justify-center gap-1 text-xs font-bold hover:text-[var(--glt-lime)]"
                >
                  <RotateCw size={19} aria-hidden /> 30
                </button>
                <button
                  type="button"
                  onClick={nextSpeed}
                  aria-label={`Speed ${speed} times. Change speed`}
                  className="order-first h-10 w-14 border border-white/30 text-[13px] font-bold hover:border-[var(--glt-lime)] md:order-none"
                >
                  {speed}x
                </button>
                <Elapsed audio={audio} key={message.id} />
              </div>
            </div>
          </section>
        </>
      )}
    </PlayerContext.Provider>
  );
}

/** Follows the audio's clock without redrawing the rest of the page. */
function useClock(audio: RefObject<HTMLAudioElement | null>) {
  const [time, setTime] = useState({ now: 0, total: 0 });
  useEffect(() => {
    const el = audio.current;
    if (!el) return;
    const events = ["timeupdate", "seeking", "loadedmetadata", "durationchange", "emptied"];
    const update = () =>
      setTime({ now: el.currentTime, total: Number.isFinite(el.duration) ? el.duration : 0 });
    events.forEach((name) => el.addEventListener(name, update));
    return () => events.forEach((name) => el.removeEventListener(name, update));
  }, [audio]);
  return time;
}

/** Time played so far. */
function Elapsed({ audio }: { audio: RefObject<HTMLAudioElement | null> }) {
  const { now } = useClock(audio);
  return (
    <span className="w-14 text-right text-[13px] font-semibold tabular-nums text-white/85">
      {clock(now)}
    </span>
  );
}

function SeekBar({
  audio,
  fallback,
}: {
  audio: RefObject<HTMLAudioElement | null>;
  fallback: number;
}) {
  const { now, total } = useClock(audio);
  const max = total || fallback;
  const done = max ? Math.min(100, (now / max) * 100) : 0;
  return (
    <div className="group relative h-2">
      <div className="absolute inset-x-0 top-0 h-1.5 bg-white/20">
        <div className="h-full bg-[var(--glt-lime)]" style={{ width: `${done}%` }} />
      </div>
      <input
        type="range"
        min={0}
        max={Math.floor(max) || 1}
        step={1}
        value={Math.floor(now)}
        disabled={!total}
        onChange={(e) => {
          if (audio.current) audio.current.currentTime = Number(e.target.value);
        }}
        aria-label="Move through the message"
        aria-valuetext={`${clock(now)} of ${clock(max)}`}
        className="peer absolute inset-x-0 -top-3 m-0 h-7 w-full cursor-pointer opacity-0"
      />
      <span
        className="pointer-events-none absolute -top-1 h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-[var(--glt-lime)] peer-focus-visible:ring-4 peer-focus-visible:ring-white"
        style={{ left: `clamp(7px, ${done}%, calc(100% - 7px))` }}
        aria-hidden
      />
    </div>
  );
}
