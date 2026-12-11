import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';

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

api.post('/orders', (req, res) => {
  const o = req.body ?? {};
  const lines = Array.isArray(o.lines) ? o.lines : [];
  const valid =
    str(o.customer?.name, 100) &&
    str(o.customer?.phone, 30) &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(o.customer?.email ?? '') &&
    str(o.recipient?.name, 100) &&
    str(o.recipient?.address) &&
    str(o.recipient?.city, 100) &&
    str(o.recipient?.postalCode, 12) &&
    /^\d{4}-\d{2}-\d{2}$/.test(o.delivery?.date ?? '') &&
    (o.card?.message ?? '').length <= 200 &&
    lines.length > 0 &&
    lines.length <= 50 &&
    lines.every((l: { qty?: unknown }) => Number.isInteger(l.qty) && (l.qty as number) > 0);
  if (!valid) {
    res.status(400).json({ error: 'Invalid order' });
    return;
  }
  const orderNumber = `VR-${Date.now().toString(36).toUpperCase().slice(-6)}`;
  console.log(`[order] ${orderNumber}`, JSON.stringify(o));
  res.status(201).json({ orderNumber });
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
