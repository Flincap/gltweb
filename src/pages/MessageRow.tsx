import { useState } from "react";
import { Link } from "react-router-dom";
import { Download, Pause, Play } from "lucide-react";
import {
  audioUrl,
  collectionOf,
  downloadProps,
  formatDate,
  formatDuration,
  type Message,
} from "../lib/library";
import { usePlayer } from "../lib/player";

/** One message in the list. Play, open and download sit side by side, never one
    inside the other, so keyboards and screen readers work. */
export default function MessageRow({ message }: { message: Message }) {
  const [imageOk, setImageOk] = useState(true);
  const player = usePlayer();
  const active = player.message?.id === message.id;
  const playing = active && player.playing;
  const download = downloadProps(message);
  const collection = collectionOf(message);
  const image = imageOk && message.imageUrl;
  const meta = [formatDate(message.date), formatDuration(message.duration), message.size]
    .filter(Boolean)
    .join(" · ");
  const Icon = playing ? Pause : Play;

  return (
    <article
      className={`card-line group flex h-full items-center gap-3 p-3 transition hover:border-[var(--glt-green)] hover:shadow-[0_14px_32px_rgba(14,21,12,0.12)] sm:gap-4 sm:p-4 ${
        active ? "!border-[var(--glt-green)] !bg-[var(--glt-leaf)]" : ""
      }`}
    >
      {audioUrl(message) && (
        <button
          type="button"
          onClick={() => player.toggle(message)}
          aria-label={`${playing ? "Pause" : "Play"} ${message.title}`}
          className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden bg-[var(--glt-green)] text-white transition hover:bg-[var(--glt-green-deep)] active:scale-95 sm:h-16 sm:w-16"
        >
          {image && (
            <>
              <img
                src={image}
                alt=""
                loading="lazy"
                onError={() => setImageOk(false)}
                className="absolute inset-0 h-full w-full object-cover"
              />
              <span className="absolute inset-0 bg-black/45" />
            </>
          )}
          <Icon
            size={23}
            fill="currentColor"
            className={`relative ${playing ? "" : "ml-0.5"}`}
            aria-hidden
          />
        </button>
      )}
      <Link to={`/messages/${message.id}`} state={{ message }} className="min-w-0 flex-1 py-0.5">
        <span className="font-display line-clamp-2 text-[17px] !leading-[1.18] transition-colors group-hover:text-[var(--glt-green)] sm:text-xl">
          {message.title}
        </span>
        <span className="mt-1 block truncate text-sm font-semibold">
          {message.speaker}
          {collection && ` · ${collection}`}
        </span>
        <span className="mt-0.5 block truncate text-[12.5px] text-[var(--glt-ink-soft)] sm:text-[13px]">
          {active ? (playing ? "Playing now" : "Paused") : meta}
        </span>
      </Link>
      {download && (
        <a
          {...download}
          aria-label={`Download ${message.title}`}
          title="Download"
          className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center text-[var(--glt-green)] sm:mr-0 transition hover:bg-[var(--glt-green)] hover:text-white"
        >
          <Download size={21} aria-hidden />
        </a>
      )}
    </article>
  );
}
