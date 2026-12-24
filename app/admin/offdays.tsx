'use client';
import {useCallback,useEffect,useState} from 'react';
import {zi} from '@/lib/date';
const local=(d:Date)=>d.toLocaleDateString('sv-SE',{timeZone:'Europe/Bucharest'});
const iso=(d:Date)=>d.toLocaleDateString('sv-SE');
const start=(p:string)=>local(new Date(p.slice(2,p.indexOf(',')-1).replace(' ','T').replace(/\+00$/,'Z')));
export default function OffDays({sb,rows}:{sb:any;rows:any[]}){
 const [m,setM]=useState(()=>new Date(new Date().getFullYear(),new Date().getMonth(),1));
 const [blocks,setB]=useState<any[]>([]),[sel,setSel]=useState<string[]>([]),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false);
 const load=useCallback(async()=>{const r=await sb.from('blocks').select('*').order('period');if(r.error)setMsg(r.error.message);else setB(r.data??[])},[sb]);
 useEffect(()=>{load()},[load]);
 const blocked=new Map<string,number[]>();
 for(const b of blocks){const d=start(b.period);blocked.set(d,[...(blocked.get(d)??[]),b.id])}
 const toBlock=sel.filter(d=>!blocked.has(d)).sort(),toFree=sel.filter(d=>blocked.has(d)).sort();
 const booked=(d:string)=>rows.filter(r=>r.status==='confirmed'&&local(new Date(r.starts_at))===d).length;
 const list=(a:string[])=>a.map(zi).join(', ');
 async function confirm(){
  const n=toBlock.reduce((t,d)=>t+booked(d),0);
  if(!window.confirm([toBlock.length?`Blochezi: ${list(toBlock)}?`:'',toFree.length?`Deblochezi: ${list(toFree)}?`:'',n?`Atenție: în zilele de blocat ai ${n} programări confirmate. Ele NU se anulează.`:''].filter(Boolean).join('\n')))return;
  setBusy(true);setMsg('');let error:any=null;
  for(const d of toBlock){error=(await sb.rpc('block_day',{p_day:d})).error;if(error)break}
  if(!error&&toFree.length)error=(await sb.from('blocks').delete().in('id',toFree.flatMap(d=>blocked.get(d)!))).error;
  await load();setBusy(false);if(error)setMsg(error.message);else{setSel([]);setMsg('Salvat.')}}
 const btn='rounded border border-gold px-3 py-2',today=iso(new Date());
 const count=new Date(m.getFullYear(),m.getMonth()+1,0).getDate();
 return <section className="space-y-3">
  <p>Apasă pe zilele pe care vrei să le blochezi, apoi confirmă. Apasă pe o zi roșie ca să o deblochezi.</p>
  <div className="flex items-center justify-between"><button className={btn} onClick={()=>setM(new Date(m.getFullYear(),m.getMonth()-1,1))}>Înapoi</button><h2 className="text-2xl">{m.toLocaleDateString('ro-RO',{month:'long',year:'numeric'})}</h2><button className={btn} onClick={()=>setM(new Date(m.getFullYear(),m.getMonth()+1,1))}>Înainte</button></div>
  <div className="grid grid-cols-7 gap-1 text-center">{['L','Ma','Mi','J','V','S','D'].map(z=><span key={z}>{z}</span>)}
   {Array.from({length:(m.getDay()+6)%7},(_,i)=><span key={'g'+i}/>)}
   {Array.from({length:count},(_,i)=>{const d=iso(new Date(m.getFullYear(),m.getMonth(),i+1)),b=blocked.has(d),s=sel.includes(d),n=booked(d);
    return <button key={d} disabled={d<today||busy} aria-pressed={s} onClick={()=>{setMsg('');setSel(s?sel.filter(x=>x!==d):[...sel,d])}} className={`min-h-14 rounded border disabled:opacity-30 ${b?'bg-red-800':'bg-black/60'} ${s?'border-4 border-white':'border-white/20'}`}>
     <b>{i+1}</b>{s&&<span className="block text-xs">{b?'deblochez':'blochez'}</span>}{!s&&n>0&&<span className="block text-xs">{n} progr.</span>}</button>})}
  </div>
  {sel.length>0&&<div className="flex flex-wrap gap-2"><button className="btn" disabled={busy} onClick={confirm}>Confirmă ({sel.length} {sel.length===1?'zi':'zile'})</button><button className={btn} onClick={()=>setSel([])}>Renunță</button></div>}
  <p role="status">{msg}</p>
 </section>}
