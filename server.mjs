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
let listenPort = port;
server.on('error', (error) => {
  if (error.code !== 'EADDRINUSE') throw error;
  if (host === '127.0.0.1' && process.env.PORT === undefined && listenPort === 4321) {
    listenPort = 4381;
    console.log(`Port ${port} is already in use. Trying local preview on ${listenPort}.`);
    server.listen(listenPort, host);
    return;
  }
  console.error(`Port ${listenPort} is already in use on ${host}. Set PORT to a free port or stop the other server.`);
  process.exitCode = 1;
});
server.once('listening', () => console.log(`PayToCrawl running at http://${host}:${server.address().port}/`));
server.listen(listenPort, host);
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => server.close());
}
