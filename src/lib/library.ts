/**
 * The message library.
 *
 * GLT does not keep its own copy. Every message is read live from the Segun
 * Obadje Teaching Ministries library, so whatever the team uploads there shows
 * here by itself, with nothing to edit or redeploy on this site.
 *
 * The browser only ever talks to our own address (/library/...). vercel.json
 * passes those requests on to the library. That keeps the strict
 * `connect-src 'self'` security rule in place. If the library ever moves, the
 * addresses to change are in vercel.json, plus FILES_HOST below.
 */
const LIBRARY = "/library";
const FILES_HOST = "files.segunobadje.org";

export type Message = {
  id: string;
  title: string;
  speaker: string;
  size?: string | null;
  downloadUrl: string;
  imageUrl?: string | null;
  date: string;
  category?: string[];
  isSeries: boolean;
  seriesTitle?: string | null;
  specialMeeting: boolean;
  specialMeetingName?: string | null;
  description?: string | null;
  duration?: number | null;
};

export type MessagesPage = {
  data: Message[];
  totalMessages: number;
  currentPage: number;
  totalPages: number;
};

export type Filters = {
  search: string;
  speaker: string;
  year: string;
  category: string;
};

async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`${LIBRARY}${path}`, {
    signal,
    headers: { Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`Library request failed (${res.status})`);
  return res.json() as Promise<T>;
}

export function fetchMessages(page: number, filters: Partial<Filters>, signal?: AbortSignal) {
  const params = new URLSearchParams({
    page: String(page),
    sortField: "date",
    sortOrder: "desc",
  });
  for (const [key, value] of Object.entries(filters)) {
    if (value) params.set(key, value);
  }
  return getJson<MessagesPage>(`/messages?${params}`, signal);
}

export const fetchMessage = (id: string, signal?: AbortSignal) =>
  getJson<Message>(`/messages/${encodeURIComponent(id)}`, signal);

/** Names for the filter menus. */
export async function fetchNames(kind: "speakers" | "categories", signal?: AbortSignal) {
  const list = await getJson<{ name: string; messageCount?: number }[]>(`/${kind}`, signal);
  // Names left with no messages (after a merge, for example) are not offered.
  return list.filter((item) => item.name && item.messageCount !== 0).map((item) => item.name);
}

/**
 * Link props for a message's Download button. Files the library hosts are saved
 * straight to the device; anything hosted elsewhere opens in a new tab.
 */
export function downloadProps(m: Message) {
  try {
    const url = new URL(m.downloadUrl);
    if (url.hostname === FILES_HOST) {
      return { href: `${LIBRARY}/messages/${encodeURIComponent(m.id)}/download` };
    }
    if (url.protocol === "https:") {
      return { href: url.href, target: "_blank", rel: "noopener noreferrer" };
    }
  } catch {
    /* no usable link: fall through */
  }
  return null;
}

/** Address to play a message from, when the library hosts the file itself. */
export function audioUrl(m: Message) {
  try {
    const url = new URL(m.downloadUrl);
    return url.protocol === "https:" && url.hostname === FILES_HOST ? url.href : null;
  } catch {
    return null;
  }
}

/** "27 Dec 2026", or nothing when the date is not known. */
export function formatDate(iso: string) {
  // The library files undated messages under 1 January 2000.
  if (!iso || iso.startsWith("2000-01-01")) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  // Dates are stored as midnight UTC. Without this, North America sees the day before.
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatDuration(minutes?: number | null) {
  if (!minutes || minutes <= 0) return "";
  const total = Math.round(minutes);
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (!h) return `${m} min`;
  return m ? `${h} hr ${m} min` : `${h} hr`;
}

/** The series or special meeting a message belongs to, if any. */
export const collectionOf = (m: Message) =>
  (m.isSeries && m.seriesTitle) || (m.specialMeeting && m.specialMeetingName) || "";

/** Messages whose year is not known yet are filed under this year. */
export const PENDING_YEAR = "2000";

/** This year back to 2007, the oldest dated messages in the library. */
export function yearOptions(from = 2007) {
  const now = new Date().getFullYear();
  return Array.from({ length: now - from + 1 }, (_, i) => String(now - i));
}
