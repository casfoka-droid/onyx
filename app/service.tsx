'use client';
import {useState} from 'react';
import {dur} from '@/lib/dur';
const ext=['jpg','jpeg','png','JPG','JPEG','PNG'];
export default function Service({x,photo}:{x:any;photo:number}){
 const [open,setOpen]=useState(false),[k,setK]=useState(0);
 const row=<span className="flex w-full justify-between gap-4 text-left"><span><b className="font-medium">{x.name}</b><span className="block">{x.description} {dur(x.duration)}.</span>{photo>0&&<span className="block text-gold underline">{open?'Ascunde poza':'Vezi exemplu'}</span>}</span><span className="shrink-0">{x.extra&&!x.solo?'+':x.description?'de la ':''}{x.price} lei</span></span>;
 return <div className="border-b border-gold/40 py-4">
  {photo>0?<button className="block w-full" aria-expanded={open} onClick={()=>{setOpen(!open);setK(0)}}>{row}</button>:row}
  {open&&(k<ext.length?<img src={`/exemple/${photo}.${ext[k]}`} onError={()=>setK(v=>v+1)} alt={`Exemplu: ${x.name}`} className="mx-auto mt-3 max-h-96 rounded-lg"/>:<p className="mt-3">Poza urmează în curând.</p>)}
 </div>}
