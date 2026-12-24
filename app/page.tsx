import {dur} from '@/lib/dur';
import Link from 'next/link';
import {db} from '@/lib/db';
export const dynamic='force-dynamic';
export default async function Home(){
 const {data:s}=await db().from('services').select('*').order('id');
 const {data:h}=await db().from('hours').select('*').order('dow');
 const zile=['Duminică','Luni','Marți','Miercuri','Joi','Vineri','Sâmbătă'];
 const box='mx-auto max-w-4xl px-6 py-16';
 return <main>
  <section className={'mx-auto flex min-h-[85svh] max-w-4xl flex-col justify-end px-6 pb-12 !bg-transparent [text-shadow:0_2px_12px_#000]'}>
   <div><h1 className="text-7xl tracking-widest">ONYX</h1><p className="my-6 text-xl">Eleganță până în vârful degetelor.</p><Link href="/programare" className="btn">Programează-te</Link></div>
  </section>
  <section className={box}><h2 className="text-4xl">Studioul</h2><p className="mt-3 max-w-prose">Un spațiu liniștit, unde fiecare programare are timpul ei.</p></section>
  <section className={box}><h2 className="text-4xl">Servicii</h2>{s?.map(x=><div key={x.id} className="flex justify-between gap-4 border-b border-gold/40 py-4"><div><b className="font-medium">{x.name}</b><p>{x.description} {dur(x.duration)}.</p></div><span className="shrink-0">{x.extra&&!x.solo?'+':x.description?'de la ':''}{x.price} lei</span></div>)}</section>
  <footer className="bg-black/70 text-cream"><div className={box}><h2 className="text-4xl">Program și contact</h2>{h?.map(x=><p key={x.dow}>{zile[x.dow]}: {x.open?`${x.open.slice(0,5)}–${x.close.slice(0,5)}`:'Închis'}</p>)}<p className="mt-4">Strada Soarelui nr. 5, Dărăști-Ilfov<br/><a href="tel:0736116283" className="underline">0736 116 283</a><span className="mt-4 flex flex-wrap gap-3"><a className="btn" target="_blank" rel="noopener noreferrer" href={`https://wa.me/40736116283?text=${encodeURIComponent('Bună! Am o întrebare despre o programare.')}`}>Scrie pe WhatsApp</a><a className="btn" target="_blank" rel="noopener noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Strada Soarelui 5, Dărăști-Ilfov')}`}>Cum ajung</a></span></p><p><a href="https://instagram.com/onyx.nails9" className="underline">Instagram @onyx.nails9</a>, <Link href="/confidentialitate" className="underline">Confidențialitate</Link></p></div></footer>
 </main>}
