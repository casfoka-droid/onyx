'use client';
export const zi=(iso:string)=>iso?iso.split('-').reverse().join('/'):'';
export function DateInput({value,onChange,required}:{value:string;onChange:(v:string)=>void;required?:boolean}){
 return <span className="relative block">
  <span className="field flex justify-between gap-3"><span>{zi(value)||'zz/ll/aaaa'}</span><span aria-hidden>📅</span></span>
  <input type="date" aria-label="Alege data" required={required} value={value} onChange={e=>onChange(e.target.value)}
   onClick={e=>{try{e.currentTarget.showPicker()}catch{}}} className="absolute inset-0 h-full w-full cursor-pointer opacity-0"/>
 </span>}
