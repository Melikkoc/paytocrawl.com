import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const path=resolve(process.env.PAYTOCRAWL_DATA_DIR||'.data','requests.sqlite');
if(!existsSync(path)) {
  console.log('The local PayToCrawl inbox is empty.');
} else {
  const db=new DatabaseSync(path,{readOnly:true});
  try {
    const rows=db.prepare('SELECT * FROM requests ORDER BY created DESC LIMIT 100').all();
    for(const row of rows) {
      console.log(JSON.stringify({reference:row.id.slice(0,8),created:new Date(row.created).toISOString(),...JSON.parse(row.payload)}));
    }
    console.log(rows.length+' recent requests');
  } finally {db.close()}
}
