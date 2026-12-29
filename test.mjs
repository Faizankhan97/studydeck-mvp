import {api} from './worker/api.ts'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync,readdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const db=new DatabaseSync(':memory:')
for(const f of readdirSync('drizzle').filter(f=>f.endsWith('.sql')))db.exec(readFileSync('drizzle/'+f,'utf8'))
const DB={prepare(sql){const stmt=db.prepare(sql);return {bind(...args){return {run:()=>stmt.run(...args),all:()=>({results:stmt.all(...args)})}}}}}
const owner=crypto.randomUUID()
async function request(action,fields={}){
 const res=await api(new Request('https://example.org/api/planner',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({owner,action,...fields})}),{DB})
 return res.json()
}
const task={title:'Cells',due:'2027-01-01',subject:'Biology'}
const [saved]=(await request('save',task)).tasks
assert.equal(saved.title,task.title)
assert.equal((await request('delete',{id:saved.id,owner:crypto.randomUUID()})).tasks.length,0)
assert.equal((await request('list')).tasks.length,1)
assert.equal((await request('save',{...saved,done:1})).tasks[0].done,1)
assert.ok((await request('chat')).error)
globalThis.fetch=async(url,options)=>{
 assert.equal(url,'https://openrouter.ai/api/v1/chat/completions')
 assert.match(options.body,/Cells/)
 return Response.json({choices:[{message:{content:'Test answer'}}]})
}
assert.equal((await request('chat',{key:'test',question:'Plan'})).answer,'Test answer')
assert.deepEqual((await request('delete',saved)).tasks,[])
console.log('CRUD, isolation and simulated tutor passed')
