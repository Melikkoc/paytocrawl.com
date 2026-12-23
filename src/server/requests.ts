import type { APIContext } from 'astro';
import { randomUUID } from 'node:crypto';
import { normalize } from '../data/contact';
import { canSubmit,saveSubmission } from './inbox';

const headers={
  'Cache-Control':'no-store',
  'X-Robots-Tag':'noindex',
  'X-Content-Type-Options':'nosniff',
  'Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'",
};
export const fail=(status:number,error:string,extra?:Record<string,string>)=>Response.json({error},{status,headers:{...headers,...extra}});

async function read(request:Request) {
  const reader=request.body?.getReader();
  if(!reader) return '';
  const decoder=new TextDecoder('utf-8',{fatal:true});
  let bytes=0,text='';
  while(true){
    const {value,done}=await reader.read();
    if(done)return text+decoder.decode();
    bytes+=value.byteLength;
    if(bytes>8192){await reader.cancel();return null}
    text+=decoder.decode(value,{stream:true});
  }
}

export async function receive(context:Pick<APIContext,'request'|'url'|'site'|'clientAddress'>) {
  const {request,url}=context;
  const origin=request.headers.get('origin');
  const scope=request.headers.get('sec-fetch-site');
  // The standalone adapter normalizes an unconfigured host to localhost.
  // Allow the two loopback spellings only at the port this server listens on.
  const port=import.meta.env.DEV?url.port:(process.env.PORT || '4321');
  const allowedOrigins=[context.site?.origin,'http://127.0.0.1:'+port,'http://localhost:'+port];
  if((scope&&scope!=='same-origin'&&scope!=='none')||(origin&&!allowedOrigins.includes(origin))){
    return fail(403,'Submit this form from PayToCrawl.');
  }
  if(Number(request.headers.get('content-length'))>8192) return fail(413,'Your message is too long.');
  const type=request.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
  if(type!=='application/json'&&(type!=='application/x-www-form-urlencoded'||!origin))return fail(415,'Use a supported form format.');
  let body:unknown;
  try {
    const raw=await read(request);
    if(raw===null)return fail(413,'Your message is too long.');
    if(type==='application/json')body=JSON.parse(raw);
    else {
      const pairs=new URLSearchParams(raw);
      if(new Set(pairs.keys()).size!==pairs.size) return fail(400,'Use each field only once.');
      body=Object.fromEntries(pairs);
    }
  } catch {return fail(400,'Check the format of your request.')}
  const submission=normalize(body);
  const key=(body as {key?:unknown}|null)?.key??randomUUID();
  if(!submission||typeof key!=='string'||!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(key)){
    return fail(400,'Check your email and complete all required fields.');
  }
  if(!canSubmit(context.clientAddress))return fail(429,'Too many requests. Try again in ten minutes.',{'Retry-After':'600'});
  try {
    if(!await saveSubmission(key.toLowerCase(),submission)){
      return fail(409,'This receipt already belongs to a different request. Submit again to create a new receipt.');
    }
  } catch {
    return fail(503,'The inbox is unavailable. Try again later.');
  }
  return Response.json({saved:true,reference:key.slice(0,8),message:'Saved to the local demo inbox. No email was sent.'},{status:201,headers});
}
