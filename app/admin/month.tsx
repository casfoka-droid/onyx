'use client';
import {useEffect,useState} from 'react';
export default function Month({sb}:{sb:any}){
 const n=new Date(),next=new Date(n.getFullYear(),n.getMonth()+1,1),iso=next.toLocaleDateString('sv-SE');
 const auto=Date.now()>=new Date(next.getFullYear(),next.getMonth(),-6).getTime();
 const name=next.toLocaleDateString('ro-RO',{month:'long',year:'numeric'});
 const [open,setOpen]=useState(false),[msg,setMsg]=useState('');
 useEffect(()=>{sb.from('settings').select('unlocked').single().then((r:any)=>setOpen(r.data?.unlocked===iso))},[sb,iso]);
 async function toggle(){const {error}=await sb.from('settings').update({unlocked:open?null:iso}).eq('id',1);if(error)setMsg(error.message);else{setOpen(!open);setMsg('')}}
 return <section className="space-y-2"><p>Programări pentru {name}: <b>{auto||open?'deschise':'blocate'}</b>{auto?' (deschise automat)':''}</p>
  {!auto&&<button className="btn" onClick={toggle}>{open?'Blochează din nou':'Deblochează'}</button>}<p role="alert">{msg}</p></section>}
