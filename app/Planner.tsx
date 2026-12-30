'use client'
import Link from 'next/link'
import {usePathname} from 'next/navigation'
import {useState,useEffect,useRef} from 'react'
import {Layers,Plus,Check,Pencil,Trash2,Sparkles,Settings2,Send,CalendarDays,ListChecks,X,BookOpen} from 'lucide-react'
type Task={id:string,title:string,subject:string,due:string,done:number}
const blank={id:'',title:'',subject:'',due:'',done:0}
function day(){const d=new Date();return new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)}
async function call(body:any){
 let owner=localStorage.getItem('planner')
 if(!owner){owner=crypto.randomUUID();localStorage.setItem('planner',owner)}
 const r=await fetch('/api/planner',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...body,owner})})
 if(!r.headers.get('content-type')?.includes('json'))throw Error('Connection failed. Please retry.')
 const data=await r.json() as {tasks:Task[];configured:boolean;answer:string;error?:string}
 if(!r.ok)throw Error(data.error)
 return data
}
export default function Planner(){
 const path=usePathname()
 const [tasks,set]=useState<Task[]>([]),[draft,edit]=useState(blank),[filter,select]=useState('All'),[busy,wait]=useState(true),[error,fail]=useState(''),[today,date]=useState('')
 const modal=useRef<HTMLDialogElement>(null),log=useRef<HTMLDivElement>(null)
 const [key,token]=useState(''),[settings,show]=useState(false),[configured,config]=useState(false),[query,ask]=useState(''),[thinking,think]=useState(false),[messages,chat]=useState<{role:string,content:string}[]>([]),[warning,warn]=useState('')
 async function sync(action='list',item=blank){
 wait(true);fail('')
 try{const data=await call({...item,action});set(data.tasks);config(data.configured);modal.current?.close();if(action==='save'&&!item.id)select('All')}
 catch(e:any){fail(e.message)}finally{wait(false)}
 }
 useEffect(()=>{date(day());sync();const t=setInterval(()=>date(day()),60000);return()=>clearInterval(t)},[])
 useEffect(()=>{if(log.current)log.current.scrollTop=log.current.scrollHeight},[messages,thinking,path])
 function open(t:Task){edit(t);fail('');modal.current?.showModal()}
 async function send(question:string){
 if(!question.trim()||thinking)return
 if(!key.trim()&&!configured){show(true);ask(question);warn('Add an OpenRouter key to send your question.');return}
 think(true);warn('');ask('')
 const next=[...messages,{role:'user',content:question}];chat(next)
 try{const data=await call({action:'chat',question,history:messages,key:key.trim()});chat([...next,{role:'assistant',content:data.answer}])}
 catch(e:any){warn(e.message);ask(question);chat(messages)}finally{think(false)}
 }
 const completed=tasks.filter(t=>t.done).length
 const items=tasks.filter(t=>filter==='All'||(filter==='Completed'?t.done:!t.done))
 return <><header><nav><Link href="/" aria-label="Studydeck home"><b><Layers/>Studydeck</b></Link><Link href="/tasks" aria-current={path==="/tasks"?"page":undefined}><ListChecks/>Tasks</Link><Link href="/tutor" aria-current={path==="/tutor"?"page":undefined}><Sparkles/>AI tutor</Link></nav></header>
 <main className={path==="/"?"":"single"}>{path!=="/tutor"&&<section><div className="hero"><small><CalendarDays/>{today&&new Date(today+'T12:00').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})}</small>
 <h1>{path==="/tasks"?"Tasks":"Study planner"}</h1><div>{tasks.length?completed+' of '+tasks.length+' tasks complete':'Add your first task to get started.'}</div>
 <progress value={completed} max={tasks.length||1}/>
 <svg className="mountains" viewBox="0 0 400 210" aria-hidden><circle cx="252" cy="84" r="56" fill="#ffcc76"/><path fill="#95c9af" d="M0 210L169 70l63 61 71-43 97 62v60"/><path fill="#fff9e7" d="M119 111l50-41 44 43-36-14-11 12-13-13Z"/><path fill="#529c89" d="M30 210Q114 112 244 164L400 65v145"/><path fill="#23675e" d="M80 210Q236 194 400 127v83"/>{[267,294,336,364,389].map((x,i)=><path key={x} fill="#164b45" transform={'translate('+x+' '+(184-i*8)+')'} d="M0-58l-11 25h5l-11 20h6L-21 4h42L11-13h6L6-33h5Z"/>)}</svg></div>
 <article id="tasks"><div className="row"><h2>My tasks</h2><button className="primary" disabled={busy} onClick={()=>open({...blank,due:day()})}><Plus/>Add task</button></div>
 <div className="tabs">{['All','Pending','Completed'].map(f=><button key={f} aria-pressed={filter===f} onClick={()=>select(f)}>{f}</button>)}</div>
 {error&&<p role="alert">{error} <button onClick={()=>sync()}>Retry</button></p>}
 {!items.length&&<div className="empty"><BookOpen/><h3>{busy?'Loading…':tasks.length?'No '+filter.toLowerCase()+' tasks':'Your planner is empty'}</h3>{!busy&&!tasks.length&&'Use Add task to schedule an assignment or exam.'}</div>}
 {items.map(t=><div className="task" key={t.id}><button disabled={busy} className={'box '+(t.done?'checked':'')} aria-label={'Toggle '+t.title} onClick={()=>sync('save',{...t,done:t.done?0:1})}>{!!t.done&&<Check/>}</button><div style={{flex:1}}><strong style={{textDecoration:t.done?'line-through':'none'}}>{t.title}</strong><small><span>{t.subject}</span><em className={!t.done&&t.due<today?'late':''}>{t.due===today?'Today':t.due}</em></small></div><button aria-label="Edit task" disabled={busy} onClick={()=>open(t)}><Pencil/></button><button aria-label="Delete task" disabled={busy} onClick={()=>confirm('Delete '+t.title+'?')&&sync('delete',t)}><Trash2/></button></div>)}
 </article></section>}
 {path!=="/tasks"&&<article id="tutor"><div className="row"><h2><Sparkles/>AI tutor</h2><button aria-label="Tutor settings" onClick={()=>show(!settings)}><Settings2/></button></div>
 <small>Powered by OpenRouter</small>
 {settings&&<label>OpenRouter API key<input type="password" autoComplete="off" placeholder="sk-or-…" value={key} onChange={e=>token(e.target.value)}/>Kept in memory until refresh. <a href="https://openrouter.ai/keys" target="_blank" rel="noreferrer">Get a key</a></label>}
 <div className="log" ref={log}><p>What would you like to study? I can use your tasks and due dates to help you plan.</p>
 {!messages.length&&['Plan my study day','What should I prioritize?','Quiz me on a subject'].map(q=><button key={q} onClick={()=>send(q)}>{q}</button>)}
 {messages.map((m,i)=><p key={i} className={m.role}>{m.content}</p>)}{thinking&&<p>Thinking…</p>}</div>
 {warning&&<p role="alert">{warning}</p>}
 <form className="compose" onSubmit={e=>{e.preventDefault();send(query)}}><input aria-label="Message tutor" maxLength={1500} value={query} placeholder="Ask your tutor…" onChange={e=>ask(e.target.value)}/><button className="primary" disabled={thinking||!query.trim()} aria-label="Send"><Send/></button></form>
 <small>Sending shares tasks and recent chat with OpenRouter.</small></article>}
 </main><dialog ref={modal}><form onSubmit={e=>{e.preventDefault();sync('save',draft)}}><div className="row"><h2>{draft.id?'Edit task':'Add task'}</h2><button type="button" aria-label="Close" onClick={()=>modal.current?.close()}><X/></button></div>
 {(['title','subject','due'] as const).map((k,i)=><label key={k}>{['Task title','Subject','Due date'][i]}<input required maxLength={i===1?40:120} type={i===2?'date':'text'} value={draft[k]} onChange={e=>edit({...draft,[k]:e.target.value})}/></label>)}{error&&<p role="alert">{error}</p>}<button className="primary" disabled={busy}>Save task</button></form></dialog></>
}
