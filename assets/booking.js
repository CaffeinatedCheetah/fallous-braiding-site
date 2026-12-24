'use strict';
(function(){
 const root=document.getElementById('book-appointment');if(!root||!root.dataset.api)return;
 const form=document.getElementById('online-booking-form'),fields=document.getElementById('booking-fields'),day=document.getElementById('booking-date'),style=document.getElementById('booking-style'),status=document.getElementById('booking-status'),submit=document.getElementById('booking-submit'),result=document.getElementById('booking-confirmation'),times=document.getElementById('booking-times'),details=document.getElementById('booking-details'),summary=document.getElementById('booking-selection'),submitStatus=document.getElementById('booking-submit-status'),verificationStatus=document.getElementById('booking-verification-status'),slotInputs=[...form.querySelectorAll('input[name="booking-time"]')],groups=[...times.querySelectorAll('.slot-group')],dayparts=[...times.querySelectorAll('[data-daypart]')];
 const api=root.dataset.api,siteKey=root.dataset.sitekey;
 if(location.origin!=='https://fallousafricanhairbraiding.com'||!api||!siteKey)return;
 const localDay=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Detroit',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day};
 day.min=localDay();day.max=new Date(Date.parse(day.min+'T00:00:00Z')+60*86400000).toISOString().slice(0,10);
 const requested=new URL(location.href).searchParams.get('style');if([...style.options].some(o=>o.value===requested))style.value=requested;
 let generation=0,token='',widget=null,busy=false,completed=false,requestId=crypto.randomUUID(),selected='',liveSlots=new Set(),challengeStarted=false;
 const measured=new Set();const measure=name=>{if(measured.has(name))return;measured.add(name);document.dispatchEvent(new Event(name))};
 const msg=t=>status.textContent=t;
 const submitMsg=t=>{submitStatus.textContent=t;submitStatus.hidden=!t};
 const verificationMsg=t=>{verificationStatus.textContent=t;verificationStatus.hidden=!t};
 const refreshSubmit=()=>{submit.disabled=busy||completed||!selected||!token||!style.value||!liveSlots.has(selected)};
 const selectedLabel=()=>slotInputs.find(s=>s.value===selected)?.nextElementSibling.textContent||'';
 const dateLabel=()=>day.value?new Intl.DateTimeFormat('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}).format(new Date(day.value+'T00:00:00Z')):'';
 const summaryText=()=>[style.options[style.selectedIndex].text,dateLabel(),selectedLabel()+' Eastern'].join(' · ');
 const updateSummary=()=>{if(selected)summary.textContent=summaryText()};
 const clearSlots=()=>{liveSlots.clear();selected='';times.hidden=true;details.hidden=true;submitMsg('');for(const s of slotInputs){s.checked=false;s.disabled=true}refreshSubmit()};
 const showGroup=label=>{for(const g of groups)g.hidden=g.getAttribute('aria-label')!==label;for(const b of dayparts)b.setAttribute('aria-pressed',String(b.dataset.daypart===label))};
 const setGroups=()=>{let first='';for(const g of groups){const label=g.getAttribute('aria-label'),n=[...g.querySelectorAll('input')].filter(s=>liveSlots.has(s.value)).length;const b=dayparts.find(b=>b.dataset.daypart===label);b.textContent=label+' ('+n+')';b.disabled=!n;if(n&&!first)first=label}if(first)showGroup(first);times.hidden=!first;};
 const resetChallenge=()=>{token='';if(widget!==null&&window.turnstile)window.turnstile.reset(widget);refreshSubmit()};
 const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;
 script.onload=()=>{try{widget=window.turnstile.render('#booking-challenge',{sitekey:siteKey,action:'book_appointment',callback:t=>{token=t;verificationMsg('');refreshSubmit()},'expired-callback':()=>{token='';verificationMsg('Verification expired. Please wait for it to renew.');refreshSubmit()},'error-callback':()=>{token='';verificationMsg('Verification unavailable. You may call or text the salon.');refreshSubmit()}})}catch{verificationMsg('Verification unavailable. Please call the salon.')}};
 script.onerror=()=>verificationMsg('Verification unavailable. Please call or text the salon.');
 async function available(){
  const g=++generation;clearSlots();result.hidden=true;requestId=crypto.randomUUID();
  if(!day.value||!day.checkValidity()){msg('Choose a valid date to see available start times.');return}
  if(!style.value){msg('Choose your hairstyle to see available start times.');return}
  msg('Checking available start times…');
  try{const r=await fetch(api+'/api/booking/availability?date='+encodeURIComponent(day.value),{cache:'no-store',credentials:'omit'}),d=await r.json();if(g!==generation)return;if(!r.ok||d.date!==day.value||!Array.isArray(d.slots))throw Error(d.error||'Online booking is unavailable.');
   liveSlots=new Set(d.slots.filter(t=>slotInputs.some(s=>s.value===t)));for(const s of slotInputs){s.disabled=!liveSlots.has(s.value);s.closest('label').hidden=s.disabled;}
   setGroups();msg(liveSlots.size?'Choose an available start time below.':'No available times for this date. Choose another date or contact the salon.');
   if(liveSlots.size)measure('fallous:booking_availability_loaded');
  }catch(e){if(g===generation)msg('Online availability is unavailable. Please call or text the salon.')}
 }
 for(const b of dayparts)b.addEventListener('click',()=>showGroup(b.dataset.daypart));
 form.addEventListener('change',e=>{
  if(busy||completed)return;
  requestId=crypto.randomUUID();
  if(e.target===day||(e.target===style&&!liveSlots.size)){available();return}
  if(e.target.name==='booking-time'){
   selected=e.target.value;details.hidden=false;updateSummary();measure('fallous:booking_time_selected');
   submitMsg('');if(!challengeStarted){challengeStarted=true;verificationMsg('Preparing secure verification…');document.head.appendChild(script)}
  }else if(e.target===style)updateSummary();
  refreshSubmit();
 });
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(busy||completed||!form.reportValidity()||!token||!style.value||!liveSlots.has(selected))return;
  busy=true;refreshSubmit();fields.disabled=true;submitMsg('Confirming your appointment…');submit.textContent='Confirming…';
  const payload={requestId,name:form.elements.namedItem('booking-name').value,phone:form.elements.namedItem('booking-phone').value,style:style.value,date:day.value,time:selected,token};
  try{
   const r=await fetch(api+'/api/booking/reserve',{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}),d=await r.json();
   if(r.status===409){
    if(d.code==='duplicate_booking'||d.code==='request_used'){
     // The number/date conflict is not a slot failure. Preserve all details.
     submitMsg(d.error||'A booking already exists. Call the salon for help.');return;
    }
    if(d.code==='time_unavailable'){
     fields.disabled=false;await available();msg((d.error||'Choose another time.')+' Your name and phone are saved in this form.');day.focus();return;
    }
    // Older API responses or unknown conflicts are not proof of a full time.
    submitMsg(d.error||'Booking could not be confirmed. Call the salon before trying again.');return;
   }
   if(!r.ok){submitMsg(d.error||'We could not confirm your appointment.');return}
   if(d.status!=='confirmed'||!/^FAL-[0-9A-F]{16}$/.test(d.reference)||d.date!==payload.date||d.time!==payload.time){submitMsg('Confirmation could not be verified. Contact the salon before booking again.');return}
   completed=true;result.hidden=false;result.querySelector('strong').textContent=d.reference;result.querySelector('[data-booking-summary]').textContent=summaryText();form.hidden=true;root.querySelector('.checkout-intro').hidden=true;measure('fallous:booking_confirmed');result.focus();
   const link=document.getElementById('save-date');
   if(link&&typeof URL.createObjectURL==='function'){
    const start=d.date.replaceAll('-','')+'T'+d.time.replace(':','')+'00';
    const stamp=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
    const event=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Fallous//Arrival//EN','BEGIN:VEVENT','UID:'+d.reference+'@fallousafricanhairbraiding.com','DTSTAMP:'+stamp,'DTSTART;TZID=America/Detroit:'+start,'SUMMARY:Arrival at Fallou’s African Hair Braiding','LOCATION:13721 W Nine Mile Rd Oak Park MI 48237','DESCRIPTION:For changes call 248-336-1670. Reference '+d.reference,'BEGIN:VALARM','TRIGGER:-PT24H','ACTION:DISPLAY','DESCRIPTION:Salon appointment tomorrow','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n');
    link.href=URL.createObjectURL(new Blob([event],{type:'text/calendar'}));link.download='Fallous-appointment.ics';link.hidden=false;
   }
  }catch{submitMsg('We could not verify the result. Retry without changing your details or call the salon before booking again.')}
  finally{busy=false;submit.textContent='Confirm appointment';if(!completed){fields.disabled=false;resetChallenge()}refreshSubmit()}
 });
 fields.disabled=false;clearSlots();msg('Select your hairstyle and appointment date.');
})();
