import { createContext, useContext } from "react";
import type { Message } from "./library";

export type Player = {
  /** The message in the player bar, if any. */
  message: Message | null;
  playing: boolean;
  /** Plays a message, or pauses/resumes it if it is already in the player. */
  toggle: (m: Message) => void;
};

export const PlayerContext = createContext<Player>({
  message: null,
  playing: false,
  toggle: () => undefined,
});

export const usePlayer = () => useContext(PlayerContext);

/** "1:02:09" or "4:07". */
export function clock(seconds: number) {
  const s = Math.max(0, Math.floor(seconds || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const pad = (n: number) => String(n).padStart(2, "0");
  return h ? `${h}:${pad(m)}:${pad(s % 60)}` : `${m}:${pad(s % 60)}`;
}

/* ------- Where the listener stopped. Kept on their own device only. ------- */

const KEY = "glt-listening";
const KEEP = 40;

type Saved = { last: Message | null; at: [id: string, seconds: number][] };

function read(): Saved {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "") as Saved;
    if (Array.isArray(saved.at)) return saved;
  } catch {
    /* nothing saved, or storage is blocked */
  }
  return { last: null, at: [] };
}

export function savePosition(message: Message, seconds: number, finished = false) {
  const at = read().at.filter(([id]) => id !== message.id);
  if (!finished) at.unshift([message.id, Math.floor(seconds)]);
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({ last: finished ? null : message, at: at.slice(0, KEEP) })
    );
  } catch {
    /* storage is blocked or full: listening still works */
  }
}

export const savedPosition = (id: string) => read().at.find(([key]) => key === id)?.[1] ?? 0;

/** The last message they were part way through. */
export function unfinished() {
  const { last } = read();
  if (!last?.id || !last.title) return null;
  const seconds = savedPosition(last.id);
  return seconds > 30 ? { message: last, seconds } : null;
}
