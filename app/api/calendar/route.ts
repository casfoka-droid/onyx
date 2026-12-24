import {createClient} from '@supabase/supabase-js';
export const dynamic='force-dynamic';
const stamp=(t:number)=>new Date(t).toISOString().replace(/[-:]|\.\d{3}/g,'');
const txt=(s:string)=>s.replace(/[\\;,]/g,'\\$&').replace(/\r?\n/g,'\\n');
export async function GET(req:Request){
 const key=process.env.CALENDAR_KEY;
 if(!key||new URL(req.url).searchParams.get('key')!==key)return new Response('Not found',{status:404});
 const sb=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.SUPABASE_SERVICE_ROLE_KEY!);
 const {data,error}=await sb.from('appointments').select('id,starts_at,duration,name,extras,created_at,services(name)').neq('status','cancelled').gte('starts_at',new Date(Date.now()-30*864e5).toISOString()).order('starts_at').limit(1000);
 if(error)return new Response('Error',{status:500});
 const events=data.flatMap((a:any)=>['BEGIN:VEVENT',`UID:${a.id}@onyx`,`DTSTAMP:${stamp(Date.parse(a.created_at))}`,`DTSTART:${stamp(Date.parse(a.starts_at))}`,`DTEND:${stamp(Date.parse(a.starts_at)+a.duration*6e4)}`,
  `SUMMARY:${txt(`${a.name} - ${a.services?.name??''}${a.extras?' + '+a.extras:''}`)}`,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:ONYX','TRIGGER:-PT1H','END:VALARM','END:VEVENT']);
 return new Response(['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ONYX//RO','X-WR-CALNAME:ONYX',...events,'END:VCALENDAR',''].join('\r\n'),{headers:{'content-type':'text/calendar; charset=utf-8','cache-control':'no-store'}});
}
