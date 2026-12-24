'use client';
import {zi} from '@/lib/date';
import {useState} from 'react';
const iso=(d:Date)=>d.toLocaleDateString('sv-SE');
export default function Calendar({rows,date,pick}:{rows:any[];date:string;pick:(d:string)=>void}){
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
     <b>{i+1}</b>{list.map(r=><span key={r.id} className="block truncate text-[10px] leading-tight sm:text-xs">{new Date(r.starts_at).toLocaleTimeString('ro-RO',{hour:'2-digit',minute:'2-digit'})} {r.name}</span>)}
    </button>})}
  </div>
  {date&&<p className="mt-2">Programările din {zi(date)} sunt mai jos. <button className="underline" onClick={()=>pick('')}>Arată toate cele viitoare</button></p>}
 </section>}
