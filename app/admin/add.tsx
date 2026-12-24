'use client';
import {DateInput,zi} from '@/lib/date';
import {useEffect,useState} from 'react';
import {dur} from '@/lib/dur';
export default function Add({sb,done}:{sb:any;done:()=>void}){
 const empty={service:'',day:'',time:'',name:'',phone:''};
 const [s,setS]=useState<any[]>([]),[f,setF]=useState(empty),[ex,setEx]=useState<number[]>([]),[msg,setMsg]=useState('');
 useEffect(()=>{sb.from('services').select('*').eq('active',true).order('id').then((r:any)=>setS(r.data??[]))},[sb]);
 async function save(e:React.FormEvent){e.preventDefault();setMsg('');
  const {error}=await sb.rpc('admin_add',{p_service:+f.service,p_day:f.day,p_time:f.time,p_name:f.name,p_phone:f.phone.replace(/[^0-9+]/g,''),p_extra:ex});
  if(error)setMsg(error.code==='23P01'?'Ora se suprapune cu altă programare.':error.code==='23514'?'Verifică numele și telefonul.':error.message);
  else{setF(empty);setEx([]);setMsg('Programarea a fost adăugată.');done()}}
 const set=(k:string)=>(e:any)=>setF({...f,[k]:e.target.value});
 return <details className="rounded border border-gold p-3"><summary className="cursor-pointer">Adaugă o clientă</summary>
  <form onSubmit={save} className="mt-3 space-y-2">
   <input className="field" required placeholder="Nume și prenume" value={f.name} onChange={set('name')}/>
   <input className="field" required type="tel" placeholder="Telefon" value={f.phone} onChange={set('phone')}/>
   <select className="field" required value={f.service} onChange={set('service')}><option value="">Alege serviciul</option>{s.filter(x=>x.solo).map(x=><option key={x.id} value={x.id}>{x.name}, {dur(x.duration)}, {x.price} lei</option>)}</select>
   {s.filter(x=>x.extra&&x.id!==+f.service).map(x=><label key={x.id} className="flex gap-2"><input type="checkbox" checked={ex.includes(x.id)} onChange={()=>setEx(ex.includes(x.id)?ex.filter(i=>i!==x.id):[...ex,x.id])}/>{x.name}, +{x.price} lei</label>)}
   <DateInput required value={f.day} onChange={v=>setF({...f,day:v})}/>
   <input className="field" required type="time" value={f.time} onChange={set('time')}/>
   <button className="btn">Salvează programarea</button><p role="alert">{msg}</p>
  </form></details>}
