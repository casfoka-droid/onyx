'use client';
import {zi} from '@/lib/date';
import {dur} from '@/lib/dur';
import {useCallback,useEffect,useMemo,useState} from 'react';
import {db} from '@/lib/db';
const iso=(d:Date)=>d.toLocaleDateString('sv-SE');
export default function P(){
 const sb=useMemo(db,[]);
 const [services,setS]=useState<any[]>([]),[svc,setSvc]=useState<any>(),[ex,setEx]=useState<number[]>([]),[month,setM]=useState(()=>new Date(new Date().getFullYear(),new Date().getMonth(),1));
 const [days,setDays]=useState<any[]>([]),[day,setDay]=useState(''),[slots,setSlots]=useState<string[]>([]),[time,setTime]=useState('');
 const [f,setF]=useState({name:'',phone:'',email:'',notes:'',website:'',ok:false}),[msg,setMsg]=useState(''),[code,setCode]=useState(''),[busy,setBusy]=useState(false);
 useEffect(()=>{sb.from('services').select('*').order('id').then(r=>{setS(r.data??[]);if(r.error)setMsg('Serviciile nu s-au încărcat. Reîncarcă pagina.')})},[sb]);
 const load=useCallback(async()=>{if(!svc)return;
  const a=await sb.rpc('get_days',{p_service:svc.id,p_extra:ex,p_from:iso(month),p_to:iso(new Date(month.getFullYear(),month.getMonth()+1,0))});setDays(a.data??[]);
  if(day){const b=await sb.rpc('get_slots',{p_service:svc.id,p_day:day,p_extra:ex});const l=(b.data??[]).map((x:any)=>x.slot);setSlots(l);setTime(t=>l.includes(t)?t:'')}},[sb,svc,month,day,ex]);
 useEffect(()=>{load();const c=sb.channel('a').on('postgres_changes',{event:'UPDATE',schema:'public',table:'availability_ping'},load).subscribe();return()=>{sb.removeChannel(c)}},[sb,load]);
 async function send(e:React.FormEvent){e.preventDefault();setBusy(true);setMsg('');
  try{const r=await fetch('/api/book',{method:'POST',body:JSON.stringify({...f,service:svc.id,extra:ex,day,time})});const j=await r.json();if(r.ok)setCode(j.code);else{setMsg(j.error);load()}}
  catch{setMsg('Conexiunea a eșuat. Încearcă din nou.')}setBusy(false)}
 if(code)return <main className="mx-auto max-w-lg p-8"><h1 className="text-4xl">Programarea ta a fost înregistrată cu succes! Îți mulțumim că ai ales ONYX.</h1><p className="mt-4">Cod: <b>{code}</b></p><div className="mt-6 flex flex-wrap gap-3"><a className="btn" href={`/api/ics?code=${code}`}>Adaugă în calendar (iPhone)</a><a className="btn" target="_blank" rel="noopener noreferrer" href={`/api/ics?code=${code}&google=1`}>Google Calendar</a></div></main>;
 const extras=services.filter(s=>s.extra&&ex.includes(s.id)),total=(k:'price'|'duration')=>extras.reduce((n,x)=>n+x[k],svc?.[k]??0);
 const chip=(on:boolean)=>`rounded border px-3 py-2 disabled:opacity-30 ${on?'bg-onyx text-white':'bg-black/60'}`;
 return <main className="mx-auto max-w-lg space-y-8 p-6"><h1 className="text-5xl">Programare</h1>
  <section><h2 className="text-2xl">Alege serviciul</h2>{services.filter(s=>s.solo).map(s=><button key={s.id} className={chip(svc?.id===s.id)+' mt-2 block w-full text-left'} onClick={()=>{setSvc(s);setEx([]);setDay('');setTime('')}}>{s.name}, {dur(s.duration)}, {s.description?'de la ':''}{s.price} lei</button>)}</section>
  {svc&&<section><h2 className="text-2xl">Adaugă extra (opțional)</h2>{services.filter(s=>s.extra&&s.id!==svc.id).map(s=><label key={s.id} className="mt-2 flex gap-2"><input type="checkbox" checked={ex.includes(s.id)} onChange={()=>{setEx(ex.includes(s.id)?ex.filter(i=>i!==s.id):[...ex,s.id]);setTime('')}}/>{s.name}, +{dur(s.duration)}, +{s.price} lei</label>)}</section>}
  {svc&&<section><h2 className="text-2xl">Alege ziua</h2><p>Luna viitoare se deschide cu cel mult 7 zile înainte sau mai devreme, la decizia studioului.</p><div className="my-2 flex justify-between">{[-1,1].map(n=><button key={n} className={chip(false)+(n>0?' order-3':'')} onClick={()=>setM(new Date(month.getFullYear(),month.getMonth()+n,1))}>{n<0?'Înapoi':'Înainte'}</button>)}<span>{month.toLocaleDateString('ro-RO',{month:'long',year:'numeric'})}</span></div>
   <div className="grid grid-cols-7 gap-1 text-center">{['L','Ma','Mi','J','V','S','D'].map(z=><span key={z}>{z}</span>)}{Array.from({length:(month.getDay()+6)%7},(_,i)=><span key={i}/>)}{days.map(d=><button key={d.day} disabled={!d.free} title={d.closed?'Închis':d.free?'Disponibil':'Indisponibil'} className={chip(day===d.day)+' !px-0'+(d.closed?' line-through':'')+(d.day===iso(new Date())?' border-gold border-2':'')} onClick={()=>{setDay(d.day);setTime('')}}>{+d.day.slice(8)}</button>)}</div></section>}
  {day&&<section><h2 className="text-2xl">Alege ora</h2><div className="flex flex-wrap gap-2">{slots.map(t=><button key={t} className={chip(time===t)} onClick={()=>setTime(t)}>{t}</button>)}{!slots.length&&<p>Nu mai sunt ore libere. Alege altă zi.</p>}</div></section>}
  {msg&&<p role="alert" className="text-pink-300">{msg}</p>}
  {time&&<form onSubmit={send} className="space-y-3"><h2 className="text-2xl">Datele tale</h2>
   {([['name','Nume și prenume'],['phone','Telefon'],['email','E-mail (opțional)'],['notes','Observații (opțional)']] as const).map(([k,l])=><label key={k} className="block">{l}<input className="field" type={k==='email'?'email':'text'} required={k==='name'||k==='phone'} value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})}/></label>)}
   <input className="hidden" tabIndex={-1} autoComplete="off" value={f.website} onChange={e=>setF({...f,website:e.target.value})}/>
   <p className="border-y border-gold py-3">{[svc,...extras].map(x=>x.name).join(' + ')}, {zi(day)} la {time}, {dur(total('duration'))}, {svc.description?'de la ':''}{total('price')} lei<br/>{f.name} {f.phone} {f.email}</p>
   <label className="flex gap-2"><input type="checkbox" required checked={f.ok} onChange={e=>setF({...f,ok:e.target.checked})}/><span>Am citit <a className="underline" href="/confidentialitate">politica de confidențialitate</a> și accept să fiu contactată despre programare.</span></label>
   <button className="btn" disabled={busy}>Confirmă programarea</button></form>}
 </main>}
