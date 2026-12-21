import React,{useState,useRef,useEffect} from 'react';
const blank=()=>({mani:'',pedi:'',mr:'No',pr:'No',md:'No',pd:'No',extension:'No',artist:'Any available'});
const services=['No','Classic Gel','Japanese Gel (Overlay)','Removal only','Other / advice'];
const designs=['No','Classic','Exclusive','Not sure'];
export default function Booking({phone,artists,close}:{phone:string,artists:string[],close:()=>void}){
 const ref=useRef<HTMLDialogElement>(null);
 const [people,set]=useState([blank()]);
 const [error,fail]=useState('');
 useEffect(()=>{
   const dialog=ref.current!;
   dialog.showModal();
   const before=document.body.style.overflow;
   document.body.style.overflow='hidden';
   return ()=>{document.body.style.overflow=before;dialog.close()};
 },[]);
 const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Kuala_Lumpur'}).format(new Date());
 function send(e:React.FormEvent<HTMLFormElement>){
   e.preventDefault();
   const f=new FormData(e.currentTarget);
   const value=(key:string)=>String(f.get(key)||'').trim();
   if(!value('name'))return fail('Please enter your name.');
   if(value('date')<today())return fail('Please choose today or a later date.');
   const lines=['Hi Nailsbylittleboo KL! I’d like to check availability.','Name: '+value('name'),'Preferred date: '+value('date').split('-').reverse().join('/'),'Preferred time: '+(value('time')||'Flexible'),'Pax: '+people.length];
   for(const [i,g] of people.entries()){
     if(g.mani==='No'&&g.pedi==='No')return fail('Please select a service for guest '+(i+1)+'.');
     lines.push('','Guest '+(i+1)+' · '+g.artist);
     for(const k of ['mani','pedi'] as const){
       if(g[k]==='No')continue;
       lines.push((k==='mani'?'Manicure: ':'Pedicure: ')+g[k]);
       if(g[k]==='Removal only')continue;
       lines.push('Removal: '+(k==='mani'?g.mr:g.pr),'Design: '+(k==='mani'?g.md:g.pd));
       if(k==='mani')lines.push('Extension: '+g.extension);
     }
   }
   if(value('notes'))lines.push('','Notes: '+value('notes'));
   lines.push('','Please confirm the timing, estimate and deposit. Thank you!');
   window.location.assign('https://wa.me/'+phone+'?text='+encodeURIComponent(lines.join('\n')));
 }
 return <dialog ref={ref} className="booking" aria-labelledby="request" onCancel={close}>
 <header><div><small>Sunway Geo · KL</small><h2 id="request">Book a visit</h2></div><button type="button" aria-label="Close" onClick={close}>×</button></header>
 <form onSubmit={send} onChange={()=>fail('')}>
 <label>Your name<input name="name" autoComplete="name" required maxLength={80}/></label>
 <div className="pair"><label>Preferred date<input type="date" name="date" min={today()} required/></label><label>Preferred time<input name="time" placeholder="Flexible" maxLength={50}/></label></div>
 <div className="pax">Pax <button type="button" disabled={people.length===1} aria-label="Remove guest" onClick={()=>{set(people.slice(0,-1));fail('')}}>–</button>{people.length}<button type="button" aria-label="Add guest" onClick={()=>set([...people,blank()])}>+</button></div>
 {people.map((g,i)=>{
    const field=(key:keyof typeof g,label:string,options:string[])=><label>{label}<select required value={g[key]} onChange={e=>set(people.map((v,j)=>j===i?{...v,[key]:e.target.value}:v))}>
    <option disabled value="">Choose…</option>{options.map(o=><option key={o}>{o}</option>)}</select></label>;
    return <fieldset key={i}><legend>Guest {i+1}</legend>
    {field('artist','Preferred artist',['Any available',...artists])}
    {(['mani','pedi'] as const).map(k=><div key={k}>
    {field(k,k==='mani'?'Manicure':'Pedicure',services)}
    {g[k]&&!['No','Removal only'].includes(g[k])&&<>
    <div className="pair">{field(k==='mani'?'mr':'pr','Removal',['No','Yes'])}{field(k==='mani'?'md':'pd','Design',designs)}</div>
    {k==='mani'&&field('extension','Extension',['No','Full set',...Array.from({length:9},(_,j)=>(j+1)+(j?' nails':' nail'))])}
    </>}</div>)}</fieldset>
 })}
 <label>Notes (optional)<textarea name="notes" placeholder="Other dates, services or design requests" maxLength={400}/></label>
 <p>Review and send your request in WhatsApp. Our KL team will confirm availability, price, duration and deposit.</p>
 {error&&<p role="alert">{error}</p>}
 <button className="coffee" type="submit">Continue to WhatsApp</button>
 <a href={'https://wa.me/'+phone}>Just have a question? Chat with us</a>
 </form></dialog>
}