import React,{useState,useRef,useEffect} from 'react';
export function Illustration(){
 const id=React.useId().replace(/[^a-z0-9]/gi,'');
 return <svg aria-hidden="true" viewBox="546 298 224 201" className="portrait">
   <defs><filter id={'ink'+id} colorInterpolationFilters="sRGB">
     <feColorMatrix type="matrix" values="0 0 0 0 .34  0 0 0 0 .22  0 0 0 0 .12  -.32 -.92 -.18 0 1.4"/>
   </filter></defs>
   <image href="/kl-vol01.webp" width="1280" height="1280" filter={'url(#ink'+id+')'}/>
 </svg>
}
const blank=()=>({mani:'No',pedi:'No',mr:'No',pr:'No',md:'',pd:'No',extension:'No',pe:'No',artist:'Any available'});
const designOnly=(artist:string)=>['Shean Yuan','Ke Xin','Ivy'].includes(artist);
const yn=['Yes','No'];
export default function Booking({phone,artists,close}:{phone:string,artists:string[],close:()=>void}){
 const [date,chooseDate]=useState('');
 const [time,chooseTime]=useState('');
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
 <header><div><small><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"><path d="M11.6 21S.8 13.2 2.1 6.7C3.3.9 10 3.7 11.7 8.4 14.8 1.9 20.8.7 22 6.6c.9 4.7-5.5 11-10.4 14.4Z"/></svg> Nailsbylittleboo KL</small><h2 id="request">Plan your visit</h2></div><Illustration/><button type="button" aria-label="Close" onClick={close}>×</button></header>
 <form onSubmit={send} onChange={()=>fail('')}>
 <div className="visit">
 <label>Preferred date<span className="picker"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v5m10-5v5M3 11h18m-13 4h1m3 0h1m3 0h1M8 18h1m3 0h1"/></svg>{date?new Date(date+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'2-digit'}):'Select date'}<input aria-label="Preferred date" type="date" name="date" min={today()} required value={date} onChange={e=>chooseDate(e.target.value)} onClick={e=>{try{e.currentTarget.showPicker?.()}catch{}}}/></span></label>
 <label>Preferred time<span className="picker">{time||'Any time'}<input aria-label="Preferred time" type="time" name="time" value={time} onChange={e=>chooseTime(e.target.value)} onClick={e=>{try{e.currentTarget.showPicker?.()}catch{}}}/></span></label>
 <div>Pax<div className="pax"><button type="button" disabled={people.length===1} aria-label="Remove guest" onClick={()=>{set(people.slice(0,-1));fail('')}}>−</button>{people.length}<button type="button" aria-label="Add guest" onClick={()=>set([...people,blank()])}>+</button></div></div>
 </div>
 <label className="inlineRow">Your name<input name="name" autoComplete="name" required maxLength={80}/></label>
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
        <span>{key==='mani'?<svg aria-hidden="true" viewBox="0 0 36 40" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"><path d="M12.8 37c.8-1.9.8-3.4-.1-4.8C8 26.7 4.3 22.3 3.1 19c-1.4-3.6 1.2-4.6 3.5-2.1l5 5.3L8 8.8c-.9-3.7 2.8-4.6 3.9-1.4l3.6 10.9-1.7-14.1c-.4-3.2 3.5-3.6 3.9-.5l1.9 14.2.9-12.4c.3-3.2 4.1-2.8 3.9.5l-.8 13 2.6-9c1-3.1 4.3-2.1 3.7.9l-2.2 10.9c-1.1 6.7-4.6 10-3.2 15.1M11.6 22.2c3.8.3 6.8 3.1 7.2 5.6M29.6 2.6v4m-2-2h4M31 28h4m-2-2v4"/></svg>:key==='pedi'?<svg aria-hidden="true" viewBox="0 0 36 40" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"><path d="M7.7 34.7C4.3 32.3 5 27.6 5 25.1c0-2.1-1.1-6.8.4-10 1.8-3.2 5.9-4 9.2-2.1 4.2 2.4 6.2 6 4.4 8.8-1.2 1.8-3.7 3-4.1 5.3-.4 3.1 1 5.3-1.8 7.6-1.5 1.1-3.9 1.2-5.4 0Z"/><ellipse cx="7.6" cy="6.2" rx="3.6" ry="4.6" transform="rotate(-12 7.6 6.2)"/><ellipse cx="15" cy="7.1" rx="2" ry="3"/><ellipse cx="20.2" cy="9.9" rx="1.8" ry="2.6" transform="rotate(17 20 10)"/><ellipse cx="23.7" cy="14.1" rx="1.5" ry="2.1" transform="rotate(20 24 14)"/><ellipse cx="24.5" cy="19" rx="1.4" ry="1.8" transform="rotate(24 24 19)"/><path d="M26.1 24q.3 5.4 5 6-4.6.5-5 6-.7-5.5-5-6 4.6-.7 5-6Zm4-19v5m-2.5-2.5h5"/></svg>:null}{label}</span>
        <div>{options.map(o=><label key={o}>
          <input type="radio" disabled={key==='md'&&o==='No'&&restricted} required name={i+'-'+key} value={o} checked={g[key]===o} onChange={()=>change(key,o)}/>
          <span style={key==='md'&&o==='No'&&restricted?{opacity:0.4,textDecoration:'line-through'}:undefined}>{o}</span>
        </label>)}</div>
      </div>;
    return <fieldset key={i}>{people.length>1&&<legend>Guest {i+1}</legend>}
    <label className="inlineRow">Preferred artist<select value={g.artist} onChange={e=>change('artist',e.target.value)}>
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
 <details><summary>Add a note (optional)</summary><textarea aria-label="Notes" name="notes" placeholder="Other dates or design requests" maxLength={400}/></details>
 <section className="quote"><div>Estimate<br/>—</div><div>Deposit<br/>—</div><div>Estimated time<br/>—</div><p>Our KL team will confirm availability, price, deposit and timing on WhatsApp.</p></section>
 {error&&<p role="alert">{error}</p>}
 <button className="coffee" type="submit"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a10 10 0 1 1-4.9 18.7L2 22l1.4-5A10 10 0 0 1 12 2Z"/><path d="M8.7 6.6c.5 0 .7.2 1 .9l1 2.2c.1.4-.2.9-.9 1.6-.2.2-.2.4 0 .8a9.3 9.3 0 0 0 3.6 3.1c.4.2.5.1.8-.2l1-1.3c.2-.3.5-.3.9-.1l2.2 1c.5.2.6.5.5.9-.2 1.6-1.7 2.8-3.8 2.4-4.2-.9-7.6-4.4-8.6-7.5-.5-1.6.9-3.8 2.3-3.8Z" fill="currentColor" stroke="none"/></svg> Continue to WhatsApp</button>
 <a href={'https://wa.me/'+phone}>Just have a question? Chat with us</a>
 </form></dialog>
}