import type { APIRoute } from 'astro';
import { fail, receive } from '../../server/requests';

export const prerender=false;
export const POST:APIRoute=receive;
export const ALL:APIRoute=()=>fail(405,'Only POST is supported.',{Allow:'POST'});
