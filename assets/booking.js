'use strict';
(function(){
 const root=document.getElementById('book-appointment');if(!root)return;
 const form=document.getElementById('online-booking-form'),fields=document.getElementById('booking-fields'),day=document.getElementById('booking-date'),style=document.getElementById('booking-style'),status=document.getElementById('booking-status'),submit=document.getElementById('booking-submit'),result=document.getElementById('booking-confirmation'),slotInputs=[...form.querySelectorAll('input[name="booking-time"]')];
 const api=root.dataset.api,siteKey=root.dataset.sitekey;
 if(location.origin!=='https://fallousafricanhairbraiding.com'||!api||!siteKey)return;
 const localDay=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Detroit',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day};
 day.min=localDay();day.max=new Date(Date.parse(day.min+'T00:00:00Z')+60*86400000).toISOString().slice(0,10);
 const requested=new URL(location.href).searchParams.get('style');if([...style.options].some(o=>o.value===requested))style.value=requested;
 let generation=0,token='',widget=null,busy=false,completed=false,requestId=crypto.randomUUID(),selected='',liveSlots=new Set();
 const refreshSubmit=()=>{submit.disabled=busy||completed||!selected||!token||!liveSlots.has(selected)};
 const clearSlots=()=>{liveSlots.clear();selected='';for(const s of slotInputs){s.checked=false;s.disabled=true}refreshSubmit()};
 const msg=t=>status.textContent=t;
 const resetChallenge=()=>{token='';if(widget!==null&&window.turnstile)window.turnstile.reset(widget);refreshSubmit()};
 const script=document.createElement('script');
 script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;
 script.onload=()=>{try{widget=window.turnstile.render('#booking-challenge',{sitekey:siteKey,action:'book_appointment',callback:t=>{token=t;refreshSubmit()},'expired-callback':()=>{token='';refreshSubmit()},'error-callback':()=>{token='';msg('Verification unavailable. You may call or text the salon.');refreshSubmit()}})}catch{msg('Verification unavailable. Please call the salon.')}};
 script.onerror=()=>msg('Verification unavailable. Please call or text the salon.');
 let challengeStarted=false;
 async function available(){
  const g=++generation;clearSlots();result.hidden=true;requestId=crypto.randomUUID();
  if(!day.value||!day.checkValidity()){msg('Choose a valid date to see available start times.');return}
  msg('Checking available start times…');
  try{const r=await fetch(api+'/api/booking/availability?date='+encodeURIComponent(day.value),{cache:'no-store',credentials:'omit'}),d=await r.json();if(g!==generation)return;if(!r.ok||d.date!==day.value||!Array.isArray(d.slots))throw Error(d.error||'Online booking is unavailable.');
   liveSlots=new Set(d.slots);for(const s of slotInputs)s.disabled=!liveSlots.has(s.value);
   msg(liveSlots.size?'Choose a start time. Times are Eastern (Detroit).':'No available times for this date. Choose another date or contact the salon.');
   if(liveSlots.size&&!challengeStarted){challengeStarted=true;document.head.appendChild(script)}
  }catch(e){if(g===generation)msg('Online availability is unavailable. Please call or text the salon.')}
 }
 form.addEventListener('change',e=>{if(e.target===day){available();return}if(e.target.name==='booking-time'){selected=e.target.value}requestId=crypto.randomUUID();refreshSubmit()});
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(busy||completed||!form.reportValidity()||!token||!liveSlots.has(selected))return;
  busy=true;refreshSubmit();fields.disabled=true;msg('Confirming your appointment…');
  const payload={requestId,name:form.elements.namedItem('booking-name').value,phone:form.elements.namedItem('booking-phone').value,style:style.value,date:day.value,time:selected,token};
  try{
   const r=await fetch(api+'/api/booking/reserve',{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}),d=await r.json();
   if(!r.ok){msg(d.error||'We could not confirm your appointment.');return}
   if(d.status!=='confirmed'||!/^FAL-[0-9A-F]{16}$/.test(d.reference)||d.date!==payload.date||d.time!==payload.time){msg('Confirmation could not be verified. Contact the salon before booking again.');return}
   completed=true;result.hidden=false;result.querySelector('strong').textContent=d.reference;result.querySelector('[data-booking-summary]').textContent=style.options[style.selectedIndex].text+' · '+day.value+' · '+slotInputs.find(s=>s.value===selected)?.nextElementSibling.textContent+' Eastern';msg('Your appointment time is confirmed.');result.focus();
  }catch{msg('We could not verify the result. Retry unchanged or call the salon before making another booking.')}
  finally{busy=false;if(!completed){fields.disabled=false;resetChallenge()}refreshSubmit()}
 });
 fields.disabled=false;clearSlots();msg('Select a hairstyle and appointment date to begin.');
})();
