export const dur=(m:number)=>{const h=Math.floor(m/60),r=m%60;return h?`${h} ${h===1?'oră':'ore'}${r?` ${r} min`:''}`:`${r} min`};
