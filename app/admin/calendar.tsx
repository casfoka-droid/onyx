'use client';
import {zi} from '@/lib/date';
import {useState} from 'react';
const iso=(d:Date)=>d.toLocaleDateString('sv-SE');
const start=(p:string)=>new Date(p.slice(2,p.indexOf(',')-1).replace(' ','T').replace(/\+00$/,'Z')).toLocaleDateString('sv-SE',{timeZone:'Europe/Bucharest'});
export default function Calendar({rows,date,pick,blocks,sb,run}:{rows:any[];date:string;pick:(d:string)=>void;blocks:any[];sb:any;run:(p:PromiseLike<{error:any}>)=>void}){
 const ids=(d:string)=>blocks.filter(b=>start(b.period)===d).map(b=>b.id);
 function toggle(){
  const x=ids(date),n=rows.filter(r=>r.status==='confirmed'&&iso(new Date(r.starts_at))===date).length;
  if(x.length){if(window.confirm(`Deblochezi ziua ${zi(date)}?`))run(sb.from('blocks').delete().in('id',x))}
  else if(window.confirm(`Blochezi ziua ${zi(date)}?${n?`\nAtenție: ai ${n} programări confirmate. Ele NU se anulează.`:''}`))run(sb.rpc('block_day',{p_day:date}))}
 const [m,setM]=useState(()=>new Date(new Date().getFullYear(),new Date().getMonth(),1));
 const move=(n:number)=>setM(new Date(m.getFullYear(),m.getMonth()+n,1));
 const count=new Date(m.getFullYear(),m.getMonth()+1,0).getDate(),btn='rounded border border-gold px-3 py-1';
 return <section>
  <div className="mb-2 flex items-center justify-between"><button className={btn} onClick={()=>move(-1)}>Înapoi</button><h2 className="text-2xl">{m.toLocaleDateString('ro-RO',{month:'long',year:'numeric'})}</h2><button className={btn} onClick={()=>move(1)}>Înainte</button></div>
  <div className="grid grid-cols-7 gap-px text-center">{['L','Ma','Mi','J','V','S','D'].map(z=><span key={z}>{z}</span>)}
   {Array.from({length:(m.getDay()+6)%7},(_,i)=><span key={'g'+i}/>)}
   {Array.from({length:count},(_,i)=>{const d=iso(new Date(m.getFullYear(),m.getMonth(),i+1));
    const list=rows.filter(r=>r.status!=='cancelled'&&iso(new Date(r.starts_at))===d);
    return <button key={d} onClick={()=>pick(date===d?'':d)} className={`min-h-20 min-w-0 rounded border p-0.5 text-left align-top ${date===d?'border-gold bg-onyx':d===iso(new Date())?'border-gold':'border-white/20'}`}>
     <b>{i+1}</b>{ids(d).length>0&&<span role="img" aria-label="Zi blocată" className="block text-center text-3xl leading-none text-red-500">✕</span>}{list.map(r=><span key={r.id} className="block truncate text-[10px] leading-tight sm:text-xs">{new Date(r.starts_at).toLocaleTimeString('ro-RO',{hour:'2-digit',minute:'2-digit'})} {r.name}</span>)}
    </button>})}
  </div>
  {date&&(ids(date).length>0||date>=iso(new Date()))&&<button className="btn mt-3" onClick={toggle}>{ids(date).length?'Deblochează':'✕ Blochează'} ziua {zi(date)}</button>}
  {date&&<p className="mt-2">Programările din {zi(date)} sunt mai jos. <button className="underline" onClick={()=>pick('')}>Arată toate cele viitoare</button></p>}
 </section>}
