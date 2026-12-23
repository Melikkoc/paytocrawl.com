import { createServer } from 'node:http';
import compression from 'compression';
import { marketingRedirect } from './redirects.mjs';

// Astro handles the static build, per-page CSP and the on-demand JSON routes.
process.env.ASTRO_NODE_AUTOSTART = 'disabled';
const { handler } = await import('./dist/server/entry.mjs');
const compress = compression({ threshold: 1024 });
const server = createServer({ headersTimeout: 15_000, requestTimeout: 30_000 }, (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  marketingRedirect(req, res, () => compress(req, res, () => handler(req, res)));
});

const port = Number(process.env.PORT ?? 4321);
const host = process.env.HOST ?? '127.0.0.1';
server.listen(port, host, () => console.log('PayToCrawl running at http://' + host + ':' + port + '/'));
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => server.close());
}
