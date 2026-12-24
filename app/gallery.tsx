'use client';
import {useEffect,useRef,useState} from 'react';
const load=(src:string)=>new Promise<string|null>(res=>{const i=new Image();i.onload=()=>res(src);i.onerror=()=>res(null);i.src=src});
const find=async(n:number|string)=>{for(const e of ['jpg','jpeg','png','JPG','JPEG','PNG']){const s=await load(`/galerie/${n}.${e}`);if(s)return s}return null};
export default function Gallery(){
 const [pics,setP]=useState<string[]>([]),[i,setI]=useState(0),[turn,setT]=useState(0),x=useRef(0);
 useEffect(()=>{Promise.all(Array.from({length:12},(_,n)=>find(n+1))).then(a=>{const f=a.filter(Boolean) as string[];if(f.length)find('coperta').then(c=>setP([c??'cover',...f]))})},[]);
 useEffect(()=>{if(!turn)return;const t=setTimeout(()=>{setI(v=>(v+turn+pics.length)%pics.length);setT(0)},700);return()=>clearTimeout(t)},[turn,pics.length]);
 if(!pics.length)return null;
 const at=(n:number)=>pics[(n+pics.length)%pics.length];
 const go=(d:number)=>{if(!turn&&pics.length>1)setT(d)};
 const page=(src:string,cls='')=>src==='cover'
  ?<div key={src+cls} className={'page cover '+cls}><span>✦</span><b>ONYX</b><i>NAILS</i><small>Lucrările mele</small></div>
  :<img key={src+cls} src={src} alt="Lucrare Onyx Nails" draggable={false} className={'page '+cls}/>;
 return <section className="mx-auto max-w-4xl px-6 py-16 text-center">
  <h2 className="text-4xl">Lucrările mele</h2>
  <div className="book" onPointerDown={e=>{x.current=e.clientX}} onPointerUp={e=>{const d=e.clientX-x.current;go(d>30?-1:1)}}>
   {page(at(turn>0?i+1:i))}
   {turn>0&&page(at(i),'flip-next')}
   {turn<0&&page(at(i-1),'flip-prev')}
  </div>
  <div className="mt-4 flex items-center justify-center gap-4"><button className="btn" onClick={()=>go(-1)}>Înapoi</button><span>{i===0?'Copertă':`${i} / ${pics.length-1}`}</span><button className="btn" onClick={()=>go(1)}>Înainte</button></div>
 </section>}
