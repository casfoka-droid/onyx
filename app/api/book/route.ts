import {dur} from '@/lib/dur';
import {createClient} from '@supabase/supabase-js';
import {Resend} from 'resend';
const esc=(s:string)=>s.replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
export async function POST(req:Request){
 const b=await req.json().catch(()=>null);
 if(!b||b.website||b.ok!==true)return Response.json({error:'Cerere invalidă.'},{status:400});
 const sb=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.SUPABASE_SERVICE_ROLE_KEY!);
 const {data:a,error}=await sb.rpc('book',{p_service:b.service,p_day:b.day,p_time:b.time,p_name:b.name,p_phone:b.phone,p_email:b.email||null,p_notes:b.notes||null,p_extra:b.extra??[]});
 if(error)return Response.json({error:error.message.includes('SLOT_TAKEN')?'Ora tocmai a fost ocupată. Alege alta.':error.message.includes('LIMIT')?'Ai deja 2 programări active. Scrie-ne pe WhatsApp la 0736 116 283.':'Verifică datele introduse.'},{status:409});
 if(a.email)try{
  const {data:s}=await sb.from('services').select('name').eq('id',a.service_id).single();
  const when=new Date(a.starts_at).toLocaleString('ro-RO',{timeZone:'Europe/Bucharest',dateStyle:'full',timeStyle:'short'});
  const r=await new Resend(process.env.RESEND_API_KEY).emails.send({from:process.env.EMAIL_FROM!,to:a.email,subject:'Programare confirmată – ONYX',
   html:`<h1>ONYX</h1><p>${esc(a.name)}, programarea ta este confirmată.</p><p>${esc(s!.name)}${a.extras?' + '+esc(a.extras):''}<br>${when}<br>${dur(a.duration)}, ${a.price} lei<br>Cod: ${a.code}</p><p>${process.env.STUDIO_ADDRESS}<br>${process.env.STUDIO_PHONE}</p>`},{idempotencyKey:`confirm-${a.id}`});
  if(r.error)console.error(r.error);
 }catch(e){console.error(e)}
 if(process.env.NTFY_TOPIC)try{
  await fetch(`https://ntfy.sh/${process.env.NTFY_TOPIC}`,{method:'POST',signal:AbortSignal.timeout(4000),
   headers:{Title:'Programare noua ONYX',Click:`${new URL(req.url).origin}/admin`},
   body:new Date(a.starts_at).toLocaleString('ro-RO',{timeZone:'Europe/Bucharest',dateStyle:'full',timeStyle:'short'})});
 }catch(e){console.error(e)}
 return Response.json({code:a.code});
}
