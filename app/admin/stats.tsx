'use client';
import {useEffect,useState} from 'react';
import {dur} from '@/lib/dur';
export default function Stats({sb}:{sb:any}){
 const [month,setMonth]=useState(()=>new Date().toLocaleDateString('sv-SE').slice(0,7));
 const [rows,setRows]=useState<any[]>([]),[msg,setMsg]=useState('');
 useEffect(()=>{if(!month)return;const [y,m]=month.split('-').map(Number);let old=false;
  sb.from('appointments').select('*').gte('starts_at',new Date(y,m-1,1).toISOString()).lt('starts_at',new Date(y,m,1).toISOString()).limit(1000)
   .then((r:any)=>{if(old)return;setRows(r.data??[]);setMsg(r.error?.message??'')});return()=>{old=true}},[sb,month]);
 const done=rows.filter(r=>r.status==='completed'||(r.status==='confirmed'&&Date.parse(r.starts_at)+r.duration*6e4<Date.now()));
 const next=rows.filter(r=>r.status==='confirmed'&&!done.includes(r));
 const sum=(a:any[],k:string)=>a.reduce((n,r)=>n+r[k],0);
 const top:Record<string,{name:string;n:number;lei:number;min:number}>={};
 for(const r of done){const c=top[r.phone.replace(/\D/g,'').slice(-9)]??={name:r.name,n:0,lei:0,min:0};c.n++;c.lei+=r.price;c.min+=r.duration}
 const cards=[['Bani câștigați',`${sum(done,'price')} lei`],['Ore lucrate',dur(sum(done,'duration'))],['Cliente servite',Object.keys(top).length],['Programări efectuate',done.length],
  ['De încasat (programate)',`${sum(next,'price')} lei`],['Absențe',rows.filter(r=>r.status==='no_show').length],['Anulări',rows.filter(r=>r.status==='cancelled').length]];
 return <section className="space-y-4">
  <label className="block">Luna<input className="field" type="month" value={month} onChange={e=>setMonth(e.target.value)}/></label>
  <p role="alert">{msg}</p>
  <div className="grid grid-cols-2 gap-2">{cards.map(([l,v])=><div key={l} className="rounded border border-gold bg-black/60 p-3"><p>{l}</p><b className="text-2xl">{v}</b></div>)}</div>
  <h2 className="text-2xl">Cliente</h2>{!done.length&&<p>Nicio programare efectuată în luna aceasta.</p>}
  {Object.entries(top).sort((a,b)=>b[1].lei-a[1].lei).map(([k,c])=><p key={k} className="border-b border-gold/40 pb-1">{c.name}: {c.n} {c.n===1?'vizită':'vizite'}, {dur(c.min)}, {c.lei} lei</p>)}
 </section>}
