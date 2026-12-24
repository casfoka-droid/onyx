'use client';
import {useCallback,useEffect,useMemo,useState} from 'react';
import {db} from '@/lib/db';
import Add from './add';
import Stats from './stats';
import Calendar from './calendar';
import {dur} from '@/lib/dur';
import Month from './month';
const day=(x:any)=>new Date(x).toLocaleDateString('sv-SE',{timeZone:'Europe/Bucharest'});
const hm=(x:any)=>new Date(x).toLocaleTimeString('ro-RO',{timeZone:'Europe/Bucharest',hour:'2-digit',minute:'2-digit'});
const stare:Record<string,string>={confirmed:'Confirmată',cancelled:'Anulată',completed:'Finalizată',no_show:'Absentă'};
const wa=(p:string)=>{const n=p.replace(/\D/g,'');return n.startsWith('00')?n.slice(2):n.startsWith('0')?'4'+n:n};
export default function Admin(){
 const sb=useMemo(db,[]);
 const [user,setUser]=useState<any>(null),[email,setE]=useState(''),[pass,setPw]=useState(''),[msg,setMsg]=useState('');
 const [rows,setRows]=useState<any[]>([]),[blocks,setB]=useState<any[]>([]),[q,setQ]=useState(''),[date,setDate]=useState(''),[off,setOff]=useState('');
 const [tab,setTab]=useState('prog'),[showC,setShowC]=useState(false),[edit,setEdit]=useState(''),[nd,setNd]=useState(''),[nt,setNt]=useState('');
 useEffect(()=>{const {data}=sb.auth.onAuthStateChange((_,s)=>setUser(s?.user??null));return()=>data.subscription.unsubscribe()},[sb]);
 const load=useCallback(async()=>{
  const a=await sb.from('appointments').select('*,services(name)').gte('starts_at',new Date(Date.now()-90*864e5).toISOString()).order('starts_at').limit(1000);
  const b=await sb.from('blocks').select('*').order('period');
  if(a.error)setMsg(a.error.message);setRows(a.data??[]);setB(b.data??[])},[sb]);
 useEffect(()=>{if(!user)return;load();const c=sb.channel('adm').on('postgres_changes',{event:'UPDATE',schema:'public',table:'availability_ping'},load).subscribe();return()=>{sb.removeChannel(c)}},[user,load,sb]);
 async function run(p:PromiseLike<{error:any}>){setMsg('');const {error}=await p;if(error)setMsg(error.code==='23P01'?'Intervalul se suprapune cu altă programare.':error.message);else{setEdit('');load()}}
 const btn='rounded border bg-white px-3 py-1';
 if(!user)return <form className="mx-auto max-w-sm space-y-3 p-8" onSubmit={async e=>{e.preventDefault();const {error}=await sb.auth.signInWithPassword({email,password:pass});setMsg(error?'E-mail sau parolă greșită.':'')}}>
  <h1 className="text-4xl">ONYX admin</h1><input className="field" type="email" placeholder="E-mail" value={email} onChange={e=>setE(e.target.value)} required/><input className="field" type="password" placeholder="Parolă" value={pass} onChange={e=>setPw(e.target.value)} required/><button className="btn">Intră în cont</button><p role="alert">{msg}</p></form>;
 const today=day(Date.now()),active=rows.filter(r=>r.status!=='cancelled');
 const week=new Date(today);week.setDate(week.getDate()-(week.getDay()+6)%7);const mon=day(week);week.setDate(week.getDate()+6);const sun=day(week);
 const inWeek=active.filter(r=>day(r.starts_at)>=mon&&day(r.starts_at)<=sun);
 const s=q.toLowerCase();
 const list=rows.filter(r=>(showC||r.status!=='cancelled')&&(date?day(r.starts_at)===date:q?true:day(r.starts_at)>=today)&&(r.name.toLowerCase().includes(s)||r.phone.includes(s)));
 return <main className="mx-auto max-w-3xl space-y-5 p-5">
  <div className="flex justify-between"><h1 className="text-4xl">ONYX admin</h1><button className={btn} onClick={()=>sb.auth.signOut()}>Ieși</button></div>
  <nav className="flex gap-2">{[['prog','Programări'],['stats','Statistici']].map(([k,l])=><button key={k} onClick={()=>setTab(k)} className={`rounded border border-gold px-4 py-2 ${tab===k?'bg-onyx':''}`}>{l}</button>)}</nav>
  {tab==='stats'&&<Stats sb={sb}/>}
  <div className="space-y-5" hidden={tab!=='prog'}>
  <p className="rounded bg-onyx p-4 text-cream">Astăzi: {active.filter(r=>day(r.starts_at)===today).length}. Săptămâna aceasta: {inWeek.length}, estimat {inWeek.filter(r=>r.status!=='no_show').reduce((n,r)=>n+r.price,0)} lei.</p>
  <Month sb={sb}/>
  <Add sb={sb} done={load}/>
  <Calendar rows={rows} date={date} pick={setDate}/>
  <div className="grid gap-2 sm:grid-cols-2"><input className="field" placeholder="Caută nume sau telefon" value={q} onChange={e=>setQ(e.target.value)}/><input className="field" type="date" value={date} onChange={e=>setDate(e.target.value)}/></div>
  <p role="alert" className="text-red-800">{msg}</p>
  <label className="flex gap-2"><input type="checkbox" checked={showC} onChange={e=>setShowC(e.target.checked)}/>Arată și programările anulate</label>
  {!list.length&&<p>Nicio programare.</p>}
  {list.map(r=><article key={r.id} className="space-y-2 border-b border-gold pb-3">
   <p><b>{day(r.starts_at).split('-').reverse().join('.')} {hm(r.starts_at)}–{hm(Date.parse(r.starts_at)+r.duration*6e4)}</b> ({dur(r.duration)}) {r.name}, {r.services?.name}{r.extras?` + ${r.extras}`:''}, {r.price} lei ({stare[r.status]})</p>
   {r.notes&&<p>{r.notes}</p>}
   <div className="flex flex-wrap gap-2"><a className={btn} target="_blank" rel="noopener noreferrer" href={`https://wa.me/${wa(r.phone)}`}>WhatsApp {r.phone}</a>
   <button className={btn+' !border-red-700 !text-red-700'} onClick={()=>{if(window.confirm(`Ștergi definitiv programarea din ${day(r.starts_at).split('-').reverse().join('.')} la ${hm(r.starts_at)} a clientei ${r.name}? Nu se poate recupera.`))run(sb.from('appointments').delete().eq('id',r.id).select().single())}}>Șterge</button>
   {r.status==='confirmed'&&<><button className={btn} onClick={()=>{setEdit(r.id);setNd(day(r.starts_at));setNt(hm(r.starts_at))}}>Modifică</button>
    {(['completed','no_show','cancelled'] as const).map(v=><button key={v} className={btn} onClick={()=>{if(v!=='cancelled'||window.confirm('Anulezi programarea? Clienta nu primește e-mail automat.'))run(sb.from('appointments').update({status:v}).eq('id',r.id))}}>{v==='cancelled'?'Anulează':stare[v]}</button>)}</>}</div>
   {edit===r.id&&<div className="flex flex-wrap gap-2"><input type="date" value={nd} onChange={e=>setNd(e.target.value)}/><input type="time" value={nt} onChange={e=>setNt(e.target.value)}/><button className={btn} onClick={()=>run(sb.rpc('admin_move',{p_id:r.id,p_day:nd,p_time:nt}))}>Salvează</button></div>}
  </article>)}
  <section className="space-y-2"><h2 className="text-2xl">Zile libere</h2><label className="block">1. Apasă în căsuță și alege ziua<input className="field" type="date" value={off} onClick={e=>{try{e.currentTarget.showPicker()}catch{}}} onChange={e=>setOff(e.target.value)}/></label> <button className={btn} disabled={!off} onClick={()=>run(sb.rpc('block_day',{p_day:off}))}>2. Blochează ziua</button>
   {blocks.map(b=><p key={b.id}>{day(b.period.slice(2,b.period.indexOf(',')-1).replace(' ','T').replace(/\+00$/,'Z'))} <button className="underline" onClick={()=>run(sb.from('blocks').delete().eq('id',b.id))}>Deblochează</button></p>)}</section>
  </div>
 </main>}
