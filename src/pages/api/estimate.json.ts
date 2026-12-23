import type { APIRoute } from 'astro';
import { estimate, rate, usage } from '../../data/estimate';

export const prerender = false;

function parse(raw: string | null, bounds: typeof usage) {
  if (!raw || !/^[1-9][0-9]{0,6}$/.test(raw)) return;
  const n = Number(raw);
  if (n >= bounds.min && n <= bounds.max && (n - bounds.min) % bounds.step === 0) return n;
}

const headers = {
  'X-Robots-Tag': 'noindex',
  'X-Content-Type-Options': 'nosniff',
  'Cache-Control': 'no-store',
  'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
};

export const GET: APIRoute = ({ url }) => {
  const params = url.searchParams;
  const reads = parse(params.get('reads'), usage);
  const rateCents = parse(params.get('rateCents'), rate);
  if (params.size !== 2 || reads === undefined || rateCents === undefined) {
    return Response.json({ error: 'Choose a supported read count and rate per 1,000 reads.' }, { status: 400, headers });
  }
  return Response.json(estimate(reads, rateCents), {
    headers: { ...headers, 'Cache-Control': 'public, max-age=600, s-maxage=3600' }
  });
};

export const HEAD: APIRoute = async context => {
  const { status, headers } = await GET(context);
  return new Response(null, { status, headers });
};

export const ALL: APIRoute = () => new Response(null, {
  status: 405, headers: { ...headers, 'Allow': 'GET, HEAD' }
});
