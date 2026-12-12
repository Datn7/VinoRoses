// QR love pages: the data a buyer writes, and the checks used by both the site and the server.
import { DIGITAL_TIERS, LOVE_MESSAGE_MAX, findGift, type DigitalTierId, type GiftId } from './catalog';

export type NoteLang = 'ka' | 'en' | 'ru';

/** What the buyer writes. Optional fields only apply to tiers that include them. */
export interface LoveNoteInput {
  to: string;
  from: string;
  message: string;
  /** YouTube or Spotify track link ("Our Song" and "Eternal Rose"). */
  songUrl?: string;
  /** yyyy-mm-dd the couple got together ("Eternal Rose"). */
  since?: string;
  /** yyyy-mm-dd before which the page shows a countdown ("Eternal Rose"). */
  reveal?: string;
  /** A 3D gift shown on the page. */
  gift?: GiftId;
}

/** A stored note, as the love page receives it. */
export interface LoveNote extends LoveNoteInput {
  id: string;
  /** 'gift' = a page made for a bouquet's 3D gift, with the bouquet's card as its message. */
  tier: DigitalTierId | 'gift';
  lang: NoteLang;
  created: string;
  demo?: boolean;
}

export const LOVE_NAME_MAX = 40;

export interface Song {
  kind: 'youtube' | 'spotify';
  id: string;
}

/** Accepts YouTube (watch, youtu.be, shorts, embed) and Spotify track links; anything else is null. */
export function parseSong(url: string | undefined | null): Song | null {
  if (!url) return null;
  let u: URL;
  try {
    u = new URL(url.trim());
  } catch {
    return null;
  }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
  const host = u.hostname.replace(/^(www|m|music)\./, '');
  const youtubeId = (id: string | null | undefined) =>
    id && /^[A-Za-z0-9_-]{11}$/.test(id) ? ({ kind: 'youtube', id } as Song) : null;

  if (host === 'youtu.be') return youtubeId(u.pathname.split('/')[1]);
  if (host === 'youtube.com') {
    return youtubeId(u.searchParams.get('v') ?? u.pathname.match(/^\/(?:shorts|embed|live)\/([^/?]+)/)?.[1]);
  }
  if (host === 'open.spotify.com') {
    const id = u.pathname.match(/^\/(?:intl-[a-z-]+\/)?track\/([A-Za-z0-9]{22})/)?.[1];
    return id ? { kind: 'spotify', id } : null;
  }
  return null;
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const isDate = (v: unknown): v is string => typeof v === 'string' && DATE.test(v) && !isNaN(Date.parse(v));

const text = (v: unknown, max: number): string | null => {
  if (typeof v !== 'string') return null;
  const s = v.trim();
  return s.length > 0 && s.length <= max ? s : null;
};

/**
 * Validates and trims a note for a tier. Fields the tier does not include are dropped.
 * Returns null when a required field is missing or something is invalid.
 */
export function cleanNote(input: unknown, tierId: unknown): LoveNoteInput | null {
  const tier = DIGITAL_TIERS.find((t) => t.id === tierId);
  const n = (input ?? {}) as Record<string, unknown>;
  if (!tier) return null;
  const to = text(n['to'], LOVE_NAME_MAX);
  const from = text(n['from'], LOVE_NAME_MAX);
  const message = text(n['message'], LOVE_MESSAGE_MAX);
  if (!to || !from || !message) return null;
  const note: LoveNoteInput = { to, from, message };

  const songUrl = typeof n['songUrl'] === 'string' ? n['songUrl'].trim() : '';
  if (tier.song && songUrl) {
    if (songUrl.length > 300 || !parseSong(songUrl)) return null;
    note.songUrl = songUrl;
  }
  const gift = findGift(n['gift']);
  if (n['gift'] && !gift) return null;
  if (gift) note.gift = gift.id;
  if (tier.eternal) {
    if (n['since']) {
      if (!isDate(n['since'])) return null;
      note.since = n['since'];
    }
    if (n['reveal']) {
      if (!isDate(n['reveal'])) return null;
      note.reveal = n['reveal'];
    }
  }
  return note;
}

/**
 * The page made for a bouquet that carries a 3D gift: the card message becomes the page's
 * message (or a default line when the card is empty), signed by the sender unless anonymous.
 */
export function giftNote(gift: unknown, to: unknown, from: unknown, message: unknown): LoveNoteInput | null {
  const g = findGift(gift);
  const toName = text(to, 100)?.slice(0, LOVE_NAME_MAX);
  if (!g || !toName) return null;
  return {
    to: toName,
    from: text(from, 100)?.slice(0, LOVE_NAME_MAX) ?? '',
    message: text(message, LOVE_MESSAGE_MAX) ?? '',
    gift: g.id,
  };
}
