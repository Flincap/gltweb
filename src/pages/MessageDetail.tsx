import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowLeft, Check, Download, Link2, Pause, Play, Share2 } from "lucide-react";
import { FaWhatsapp, FaXTwitter } from "react-icons/fa6";
import { Eyebrow } from "../shared";
import Seo, { SITE } from "../Seo";
import { usePlayer } from "../lib/player";
import {
  audioUrl,
  collectionOf,
  downloadProps,
  fetchMessage,
  fetchMessages,
  formatDate,
  formatDuration,
  type Message,
} from "../lib/library";
import MessageRow from "./MessageRow";

const GREEN =
  "linear-gradient(112deg, var(--glt-green-deep) 0%, var(--glt-green) 58%, #2f9a1f 100%)";

/** Remounts per message, so nothing from the last one lingers. */
export default function MessageDetail() {
  const { id = "" } = useParams();
  return <Detail key={id} id={id} />;
}

function Detail({ id }: { id: string }) {
  const passed = (useLocation().state as { message?: Message } | null)?.message;
  const [message, setMessage] = useState<Message | null>(passed?.id === id ? passed : null);
  const [failed, setFailed] = useState(false);
  const [related, setRelated] = useState<Message[]>([]);
  const player = usePlayer();
  const [copied, setCopied] = useState(false);
  const [imageOk, setImageOk] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    fetchMessage(id, controller.signal)
      .then(setMessage)
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    fetchMessages(1, {}, controller.signal)
      .then((res) => setRelated(res.data.filter((m) => m.id !== id).slice(0, 4)))
      .catch(() => undefined);
    return () => controller.abort();
  }, [id]);

  if (!message) {
    return (
      <header
        className="slant-bottom flex min-h-[70vh] items-center text-white"
        style={{ background: GREEN }}
      >
        <div className="mx-auto w-full max-w-6xl px-5 pb-24 pt-28">
          <h1 className="font-display text-[clamp(1.9rem,4.5vw,3.4rem)]" aria-live="polite">
            {failed ? "This message did not load" : "Loading message…"}
          </h1>
          {failed && (
            <>
              <p className="mt-4 max-w-xl">It may have been moved or removed.</p>
              <Link to="/messages" className="btn btn-give mt-8">
                See all messages
              </Link>
            </>
          )}
        </div>
      </header>
    );
  }

  const download = downloadProps(message);
  const playing = player.message?.id === message.id && player.playing;
  const collection = collectionOf(message);
  const meta = [
    message.category?.join(", "),
    formatDate(message.date),
    formatDuration(message.duration),
    message.size,
  ]
    .filter(Boolean)
    .join(" · ");
  const path = `/messages/${message.id}`;
  const shareUrl = `${SITE}${path}`;
  const shareText = `${message.title}, ${message.speaker}`;
  const canShare = typeof navigator.share === "function";

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link:", shareUrl);
    }
  };

  const nativeShare = () =>
    navigator
      .share({ title: message.title, text: shareText, url: shareUrl })
      .catch(() => undefined); // closed the share sheet

  const share =
    "inline-flex min-h-11 items-center gap-2 text-sm font-bold text-white underline-offset-4 hover:underline";

  return (
    <>
      <Seo
        title={`${message.title} | GLT Church`}
        description={message.description || `${message.title} by ${message.speaker}. Download and share this message from GLT Church.`}
        path={path}
      />
      <header className="slant-bottom text-white" style={{ background: GREEN }}>
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-5 pb-16 pt-24 md:pb-24 lg:grid-cols-[1fr_auto]">
          <div className="min-w-0">
            <Link
              to="/messages"
              className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-bold underline-offset-4 hover:underline"
            >
              <ArrowLeft size={16} aria-hidden /> All messages
            </Link>
            <Eyebrow light>{collection || "Message"}</Eyebrow>
            <h1 className="font-display rise-in text-[clamp(2.1rem,5vw,4rem)] !leading-[1.05]">
              {message.title}
            </h1>
            <p className="mt-5 text-lg font-semibold">{message.speaker}</p>
            {meta && <p className="mt-1 text-[15px]">{meta}</p>}
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
              {audioUrl(message) && (
                <button
                  type="button"
                  onClick={() => player.toggle(message)}
                  className="btn btn-give w-full sm:w-auto"
                >
                  {playing ? (
                    <Pause size={17} fill="currentColor" aria-hidden />
                  ) : (
                    <Play size={17} fill="currentColor" aria-hidden />
                  )}
                  {playing ? "Pause" : "Listen now"}
                </button>
              )}
              {download && (
                <a {...download} className="btn btn-outline-light w-full sm:w-auto">
                  <Download size={17} aria-hidden /> Download
                </a>
              )}
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className={share}
              >
                <FaWhatsapp size={18} aria-hidden /> WhatsApp
              </a>
              <a
                href={`https://x.com/intent/post?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className={share}
              >
                <FaXTwitter size={16} aria-hidden /> Post on X
              </a>
              <button type="button" onClick={() => void copyLink()} className={share}>
                {copied ? <Check size={17} aria-hidden /> : <Link2 size={17} aria-hidden />}
                {copied ? "Link copied" : "Copy link"}
              </button>
              {canShare && (
                <button type="button" onClick={() => void nativeShare()} className={share}>
                  <Share2 size={16} aria-hidden /> More
                </button>
              )}
            </div>
          </div>
          {message.imageUrl && imageOk && (
            <img
              src={message.imageUrl}
              alt=""
              onError={() => setImageOk(false)}
              className="max-h-[420px] w-full max-w-sm object-contain lg:w-[340px]"
            />
          )}
        </div>
      </header>

      {message.description && (
        <p className="mx-auto max-w-6xl whitespace-pre-line px-5 pt-14 text-[16px] leading-[1.85] text-[var(--glt-ink-soft)]">
          {message.description}
        </p>
      )}

      {related.length > 0 && (
        <section className="mx-auto max-w-6xl px-5 py-12 md:py-16">
          <Eyebrow>Latest messages</Eyebrow>
          <h2 className="font-display text-[clamp(1.7rem,3vw,2.5rem)]">Keep listening</h2>
          <ul className="mt-8 grid gap-4 lg:grid-cols-2 [&>*]:min-w-0">
            {related.map((m) => (
              <li key={m.id}>
                <MessageRow message={m} />
              </li>
            ))}
          </ul>
          <Link to="/messages" className="btn btn-solid mt-8">
            See all messages
          </Link>
        </section>
      )}
    </>
  );
}
