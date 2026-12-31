import { useState } from "react";
import { Link } from "react-router-dom";
import { Download } from "lucide-react";
import {
  collectionOf,
  downloadProps,
  formatDate,
  formatDuration,
  type Message,
} from "../lib/library";

/** One message in the list. The link and the download button sit side by side,
    never one inside the other, so keyboards and screen readers work. */
export default function MessageRow({ message }: { message: Message }) {
  const [imageOk, setImageOk] = useState(true);
  const download = downloadProps(message);
  const collection = collectionOf(message);
  const meta = [formatDate(message.date), formatDuration(message.duration), message.size]
    .filter(Boolean)
    .join(" · ");

  return (
    <article className="card-line group flex h-full items-center gap-4 p-4 transition hover:border-[var(--glt-green)] hover:shadow-[0_18px_40px_rgba(14,21,12,0.12)] sm:p-5">
      <Link
        to={`/messages/${message.id}`}
        state={{ message }}
        className="flex min-w-0 flex-1 items-center gap-4"
      >
        {message.imageUrl && imageOk && (
          <img
            src={message.imageUrl}
            alt=""
            loading="lazy"
            onError={() => setImageOk(false)}
            className="h-16 w-16 shrink-0 object-cover sm:h-20 sm:w-20"
          />
        )}
        <span className="min-w-0">
          <span className="font-display line-clamp-2 text-lg !leading-[1.15] transition-colors group-hover:text-[var(--glt-green)] sm:text-xl">
            {message.title}
          </span>
          <span className="mt-1.5 block truncate text-sm font-semibold">
            {message.speaker}
            {collection && ` · ${collection}`}
          </span>
          <span className="mt-0.5 block truncate text-[13px] text-[var(--glt-ink-soft)]">
            {meta}
          </span>
        </span>
      </Link>
      {download && (
        <a
          {...download}
          aria-label={`Download ${message.title}`}
          title="Download"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--glt-green)] text-white transition hover:scale-110 hover:bg-[var(--glt-green-deep)]"
        >
          <Download size={20} aria-hidden />
        </a>
      )}
    </article>
  );
}
