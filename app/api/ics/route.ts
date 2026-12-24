import {createClient} from '@supabase/supabase-js';
export const dynamic='force-dynamic';
const stamp=(t:number)=>new Date(t).toISOString().replace(/[-:]|\.\d{3}/g,'');
export async function GET(req:Request){
 const q=new URL(req.url).searchParams,code=q.get('code')??'';
 if(!/^[0-9A-F]{8}$/.test(code))return new Response('Not found',{status:404});
 const sb=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.SUPABASE_SERVICE_ROLE_KEY!);
 const {data:a}=await sb.from('appointments').select('id,starts_at,duration').eq('code',code).eq('status','confirmed').maybeSingle();
 if(!a)return new Response('Not found',{status:404});
 const from=stamp(Date.parse(a.starts_at)),to=stamp(Date.parse(a.starts_at)+a.duration*6e4);
 const title='Programare Onyx Nails',place='Strada Soarelui 5, Dărăști-Ilfov',info=`Cod programare: ${code}. Telefon: 0736 116 283`;
 if(q.has('google'))return Response.redirect(`https://calendar.google.com/calendar/render?${new URLSearchParams({action:'TEMPLATE',text:title,dates:`${from}/${to}`,location:place,details:info})}`,302);
 const esc=(s:string)=>s.replace(/[\\;,]/g,'\\$&');
 const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ONYX//RO','BEGIN:VEVENT',`UID:${a.id}@onyx`,`DTSTAMP:${stamp(Date.now())}`,`DTSTART:${from}`,`DTEND:${to}`,`SUMMARY:${title}`,`LOCATION:${esc(place)}`,`DESCRIPTION:${esc(info)}`,
  'BEGIN:VALARM','ACTION:DISPLAY',`DESCRIPTION:${title}`,'TRIGGER:-P1D','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n');
 return new Response(ics,{headers:{'content-type':'text/calendar; charset=utf-8','content-disposition':'inline; filename="onyx.ics"','cache-control':'no-store'}});
}
