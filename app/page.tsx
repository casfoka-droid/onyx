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
  <section className={box+' grid items-center gap-10 md:grid-cols-2'}>
   <div><h1 className="text-7xl tracking-widest">ONYX</h1><p className="my-6 text-xl">Eleganță până în vârful degetelor.</p><Link href="/programare" className="btn">Programează-te</Link></div>
   {/* Înlocuiește cu fotografia ta: <img src="/hero.jpg"/> */}
   <div aria-hidden className="mx-auto h-96 w-64 rounded-t-full rounded-b-3xl border border-gold bg-onyx"/>
  </section>
  <section className={box}><h2 className="text-4xl">Studioul</h2><p className="mt-3 max-w-prose">Un spațiu liniștit, unde fiecare programare are timpul ei.</p></section>
  <section className={box}><h2 className="text-4xl">Servicii</h2>{s?.map(x=><div key={x.id} className="flex justify-between gap-4 border-b border-gold/40 py-4"><div><b className="font-medium">{x.name}</b><p>{x.description} {dur(x.duration)}.</p></div><span className="shrink-0">{x.extra&&!x.solo?'+':x.description?'de la ':''}{x.price} lei</span></div>)}</section>
  <footer className="bg-onyx text-cream"><div className={box}><h2 className="text-4xl">Program și contact</h2>{h?.map(x=><p key={x.dow}>{zile[x.dow]}: {x.open?`${x.open.slice(0,5)}–${x.close.slice(0,5)}`:'Închis'}</p>)}<p className="mt-4">Strada Soarelui nr. 5, Dărăști-Ilfov<br/><a href="tel:0736116283" className="underline">0736 116 283</a></p><p><a href="https://instagram.com/onyx.nails9" className="underline">Instagram @onyx.nails9</a>, <Link href="/confidentialitate" className="underline">Confidențialitate</Link></p></div></footer>
 </main>}
