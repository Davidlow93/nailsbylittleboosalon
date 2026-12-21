import React,{useState,useRef,useEffect} from 'react';
const blank=()=>({mani:'',pedi:'',mr:'No',pr:'No',md:'',pd:'No',extension:'No',pe:'No',artist:'Any available'});
const designOnly=(artist:string)=>['Shean Yuan','Ke Xin','Ivy'].includes(artist);
const yn=['Yes','No'];
export default function Booking({phone,artists,close}:{phone:string,artists:string[],close:()=>void}){
 const ref=useRef<HTMLDialogElement>(null);
 const [people,set]=useState([blank()]);
 const [error,fail]=useState('');
 useEffect(()=>{
   const dialog=ref.current!;
   dialog.showModal();
   const before=document.body.style.overflow;
   document.body.style.overflow='hidden';
   const viewport=window.visualViewport;
   const fit=()=>{
     if(!viewport)return;
     dialog.style.setProperty('--visible',viewport.height+'px');
     dialog.style.setProperty('--offset',viewport.offsetTop+'px');
     const input=document.activeElement;
     if(input instanceof HTMLElement && input.matches('input:not([type=radio]),textarea,select') && dialog.contains(input)){
       input.scrollIntoView({block:'nearest',behavior:'instant'});
     }
   };
   fit();
   viewport?.addEventListener('resize',fit);
   viewport?.addEventListener('scroll',fit);
   return ()=>{
     viewport?.removeEventListener('resize',fit);
     viewport?.removeEventListener('scroll',fit);
     document.body.style.overflow=before;dialog.close()
   };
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
     if(g.mani==='Yes'&&(!g.md||(designOnly(g.artist)&&!['Simple','Exclusive'].includes(g.md))))
       return fail('Please check the manicure design for guest '+(i+1)+'.');
     lines.push('','Guest '+(i+1)+' · '+g.artist);
     for(const k of ['mani','pedi'] as const){
       lines.push((k==='mani'?'Classic gel manicure: ':'Classic gel pedicure: ')+g[k]);
       if(g[k]==='Yes')lines.push('Removal: '+(k==='mani'?g.mr:g.pr),
         'Extension: '+(k==='mani'?g.extension:g.pe),'Design: '+(k==='mani'?g.md:g.pd));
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
 <div className="pair"><label>Preferred date<input type="date" name="date" min={today()} required/></label><label>Preferred time <small>(optional)</small><input type="time" name="time"/></label></div>
 <div className="pax">Pax <button type="button" disabled={people.length===1} aria-label="Remove guest" onClick={()=>{set(people.slice(0,-1));fail('')}}>–</button>{people.length}<button type="button" aria-label="Add guest" onClick={()=>set([...people,blank()])}>+</button></div>
 {people.map((g,i)=>{
    const restricted=designOnly(g.artist);
    const single=g.mani==='Yes'&&g.md==='No';
    const change=(key:keyof typeof g,value:string)=>set(people.map((v,j)=>{
      if(j!==i)return v;
      const next={...v,[key]:value};
      if(next.mani!=='Yes'||(designOnly(next.artist)&&next.md==='No'))next.md='';
      return next;
    }));
    const field=(key:keyof typeof g,label:string,options=yn)=>
      <div className="choice" role="group" aria-label={label}>
        <span>{label}</span>
        <div>{options.map(o=><label key={o}>
          <input type="radio" disabled={key==='md'&&o==='No'&&restricted} required name={i+'-'+key} value={o} checked={g[key]===o} onChange={()=>change(key,o)}/>
          <span style={key==='md'&&o==='No'&&restricted?{opacity:0.4,textDecoration:'line-through'}:undefined}>{o}</span>
        </label>)}</div>
      </div>;
    return <fieldset key={i}><legend>Guest {i+1}</legend>
    <label>Preferred artist<select value={g.artist} onChange={e=>change('artist',e.target.value)}>
      {['Any available',...artists].map(a=><option key={a} disabled={single&&designOnly(a)}>{a}</option>)}
    </select></label>
    <p className="artistNote">Shean Yuan (SY), Ke Xin (KX) and Ivy do not offer single-colour manicures.</p>
    <div className="service">
      {field('mani','Classic gel manicure')}
      {g.mani==='Yes'&&<>
        {field('mr','Removal')}
        {field('extension','Extension',['Full set','Few nails','No'])}
        {field('md','Design',['Simple','Exclusive','No'])}
        {restricted&&<p className="artistNote">{g.artist} requires a Simple or Exclusive design.</p>}
        {single&&<p className="artistNote">For single colour, choose any available artist except Shean Yuan, Ke Xin and Ivy.</p>}
      </>}
    </div>
    <div className="service">
      {field('pedi','Classic gel pedicure')}
      {g.pedi==='Yes'&&<>
        {field('pr','Removal')}
        {field('pe','Extension')}
        {field('pd','Design')}
      </>}
    </div>
    </fieldset>
 })}
 <label>Notes (optional)<textarea name="notes" placeholder="Other dates, services or design requests" maxLength={400}/></label>
 <p>Review and send your request in WhatsApp. Our KL team will confirm availability, price, duration and deposit.</p>
 {error&&<p role="alert">{error}</p>}
 <button className="coffee" type="submit">Continue to WhatsApp</button>
 <a href={'https://wa.me/'+phone}>Just have a question? Chat with us</a>
 </form></dialog>
}