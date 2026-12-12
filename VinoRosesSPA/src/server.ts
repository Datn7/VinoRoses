import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { randomBytes } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { DIGITAL_TIERS, findGift } from './app/data/catalog';
import { cleanNote, giftNote, type LoveNote, type LoveNoteInput, type NoteLang } from './app/data/love';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

/**
 * Order + newsletter API.
 * TODO before launch: persist orders (database / email to the shop) and take payment
 * (e.g. a Stripe Checkout session). For now orders are validated and logged.
 */
const api = express.Router();
api.use(express.json({ limit: '50kb' }));

const str = (v: unknown, max = 200) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;

/**
 * QR love pages, kept in a JSON file (LOVE_NOTES_FILE, default ./data/love-notes.json).
 * Fine for a small shop on one server; move to a database if you run several instances.
 */
const NOTES_FILE = resolve(process.env['LOVE_NOTES_FILE'] ?? 'data/love-notes.json');
let notes: Record<string, LoveNote> | null = null;
let writing = Promise.resolve();

async function loadNotes(): Promise<Record<string, LoveNote>> {
  if (notes) return notes;
  try {
    notes = JSON.parse(await readFile(NOTES_FILE, 'utf8')) as Record<string, LoveNote>;
  } catch {
    notes = {};
  }
  return notes;
}

function saveNotes(): Promise<void> {
  // Writes are queued so two orders at once cannot interleave.
  writing = writing.then(async () => {
    await mkdir(dirname(NOTES_FILE), { recursive: true });
    await writeFile(NOTES_FILE, JSON.stringify(notes, null, 1));
  });
  return writing;
}

const newNoteId = () => randomBytes(9).toString('base64url'); // 12 characters, unguessable

const isNoteLang = (v: unknown): v is NoteLang => v === 'ka' || v === 'en' || v === 'ru';

/** Example pages at /love/demo (?lang=en|ru), so buyers can see what they are getting. */
const DEMO: Record<NoteLang, LoveNoteInput> = {
  ka: {
    to: 'ნინო',
    from: 'გიორგი',
    message:
      'ყოველ დილით, როცა ვიღვიძებ, პირველი შენ მახსენდები. ეს ვარდები მხოლოდ მცირე ნაწილია იმისა, რასაც შენდამი ვგრძნობ. მადლობა, რომ ჩემს ცხოვრებაში ხარ.',
    songUrl: 'https://www.youtube.com/watch?v=2Vv-BfVoq4g',
    since: '2021-06-12',
  },
  en: {
    to: 'Nino',
    from: 'Giorgi',
    message:
      'Every morning, the first thing I think of is you. These roses are only a small part of what I feel for you. Thank you for being in my life.',
    songUrl: 'https://www.youtube.com/watch?v=2Vv-BfVoq4g',
    since: '2021-06-12',
  },
  ru: {
    to: 'Нино',
    from: 'Георгий',
    message:
      'Каждое утро, просыпаясь, я первым делом думаю о тебе. Эти розы — лишь малая часть того, что я к тебе чувствую. Спасибо, что ты есть в моей жизни.',
    songUrl: 'https://www.youtube.com/watch?v=2Vv-BfVoq4g',
    since: '2021-06-12',
  },
};

api.post('/orders', async (req, res) => {
  const o = req.body ?? {};
  const lines: { kind?: unknown; productId?: unknown; qty?: unknown; note?: unknown; giftId?: unknown }[] = Array.isArray(o.lines)
    ? o.lines
    : [];
  const digital = lines.filter((l) => l.kind === 'digital');
  const physical = lines.length > digital.length;
  // Each digital line must carry a valid note for its tier.
  const cleaned = digital.map((l) => cleanNote(l.note, l.productId));
  const valid =
    str(o.customer?.name, 100) &&
    str(o.customer?.phone, 30) &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(o.customer?.email ?? '') &&
    (!physical ||
      (str(o.recipient?.name, 100) &&
        str(o.recipient?.address) &&
        str(o.recipient?.city, 100) &&
        str(o.recipient?.postalCode, 12) &&
        /^\d{4}-\d{2}-\d{2}$/.test(o.delivery?.date ?? ''))) &&
    (o.card?.message ?? '').length <= 200 &&
    lines.length > 0 &&
    lines.length <= 50 &&
    digital.length <= 10 &&
    lines.every((l) => Number.isInteger(l.qty) && (l.qty as number) > 0) &&
    digital.every((l) => l.qty === 1) &&
    lines.every((l) => l.giftId === undefined || l.giftId === null || !!findGift(l.giftId)) &&
    cleaned.every((n) => n !== null);
  if (!valid) {
    res.status(400).json({ error: 'Invalid order' });
    return;
  }
  const orderNumber = `VR-${Date.now().toString(36).toUpperCase().slice(-6)}`;

  // TODO before launch: create the pages as inactive and activate them when payment is confirmed.
  const lang: NoteLang = isNoteLang(o.language) ? o.language : 'ka';
  const created: { id: string; tier: string; to: string }[] = [];
  // Bouquets with a 3D gift get their own page: the card message, signed unless anonymous.
  const giftPages = lines
    .filter((l) => l.kind !== 'digital' && findGift(l.giftId))
    .map((l) => giftNote(l.giftId, o.recipient?.name, o.card?.anonymous ? '' : o.customer?.name, o.card?.message));
  if (digital.length || giftPages.length) {
    const store = await loadNotes();
    const now = new Date().toISOString();
    digital.forEach((l, i) => {
      const id = newNoteId();
      const tier = DIGITAL_TIERS.find((t) => t.id === l.productId)!.id;
      store[id] = { ...cleaned[i]!, id, tier, lang, created: now };
      created.push({ id, tier, to: cleaned[i]!.to });
    });
    for (const page of giftPages) {
      if (!page) continue;
      const id = newNoteId();
      store[id] = { ...page, id, tier: 'gift', lang, created: now };
      created.push({ id, tier: 'gift', to: page.to });
    }
    await saveNotes();
  }

  console.log(`[order] ${orderNumber}`, JSON.stringify({ ...o, notes: created.map((n) => n.id) }));
  res.status(201).json({ orderNumber, notes: created });
});

api.get('/love/:id', async (req, res) => {
  const id = req.params['id'];
  if (id === 'demo') {
    const lang = isNoteLang(req.query['lang']) ? req.query['lang'] : 'ka';
    const note: LoveNote = { ...DEMO[lang], gift: 'ring', id, tier: 'eternal', lang, created: '2026-12-01T00:00:00Z', demo: true };
    res.json(note);
    return;
  }
  const note = /^[A-Za-z0-9_-]{8,32}$/.test(id) ? (await loadNotes())[id] : undefined;
  if (!note) {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  res.set('Cache-Control', 'no-store').json(note);
});

api.post('/newsletter', (req, res) => {
  const email = req.body?.email;
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) {
    res.status(400).json({ error: 'Invalid email' });
    return;
  }
  console.log(`[newsletter] ${email}`);
  res.json({ ok: true });
});

app.use('/api', api);

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this module is the main entry point.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url)) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
