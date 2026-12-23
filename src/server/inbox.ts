import { mkdirSync } from 'node:fs';
import { join,resolve } from 'node:path';
import type { Submission } from '../data/contact';
import type { DatabaseSync } from 'node:sqlite';

let database: DatabaseSync|undefined;
async function connect() {
  const { DatabaseSync }=await import('node:sqlite');
  if (database) return database;
  const directory=resolve(process.env.PAYTOCRAWL_DATA_DIR||'.data');
  for(const name of ['public','dist','src']) {
    const excluded=resolve(name);
    if(directory===excluded||directory.startsWith(excluded+'/'))throw new Error('Inbox requires a private data directory.');
  }
  mkdirSync(directory,{recursive:true,mode:0o700});
  const db=new DatabaseSync(join(directory,'requests.sqlite'));
  db.exec(`
    PRAGMA busy_timeout = 3000;
    PRAGMA journal_mode = WAL;
    PRAGMA secure_delete = ON;
    CREATE TABLE IF NOT EXISTS requests (
      id TEXT PRIMARY KEY, created INTEGER NOT NULL,
      kind TEXT NOT NULL, payload TEXT NOT NULL
    ) STRICT;
    CREATE INDEX IF NOT EXISTS by_time ON requests(created);
  `);
  database=db;
  return database;
}

export async function saveSubmission(key:string, submission:Submission) {
  const db=await connect();
  const now=Date.now();
  // Retire old messages when the inbox next receives a request.
  db.prepare('DELETE FROM requests WHERE created < ?').run(now-30*86_400_000);
  const payload=JSON.stringify(submission);
  const inserted=db.prepare('INSERT INTO requests(id,created,kind,payload) VALUES(?,?,?,?) ON CONFLICT(id) DO NOTHING')
    .run(key,now,submission.kind,payload);
  if(inserted.changes) return true;
  // An interrupted response may be retried. Never acknowledge a different
  // message with the same receipt, or overwrite the first one.
  return db.prepare('SELECT payload FROM requests WHERE id=?').get(key)?.payload===payload;
}

type Bucket={expires:number;count:number};
const buckets=new Map<string,Bucket>();
const windowMs=10*60*1000;
export function canSubmit(address:string) {
  const now=Date.now();
  let bucket=buckets.get(address);
  if(!bucket||bucket.expires<=now) {
    if(buckets.size>=2048) {
      for(const [key,value] of buckets) if(value.expires<=now)buckets.delete(key);
      if(buckets.size>=2048&&!bucket)return false;
    }
    bucket={expires:now+windowMs,count:0};
    buckets.set(address,bucket);
  }
  return ++bucket.count<=10;
}
