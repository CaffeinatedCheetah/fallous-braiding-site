'use strict';
(function(){
  const toolbar=document.getElementById('gallery-toolbar');
  if(toolbar){
    const buttons=[...toolbar.querySelectorAll('[data-filter]')];
    const entries=[...document.querySelectorAll('[data-category]')];
    const count=document.getElementById('gallery-count');
    const apply=category=>{
      for(const btn of buttons)btn.setAttribute('aria-pressed',String(btn.dataset.filter===category));
      let visible=0;
      for(const entry of entries){entry.hidden=category!=='All'&&entry.dataset.category!==category;if(!entry.hidden)visible++;else entry.querySelector('video')?.pause();}
      for(const id of ['gallery-photos','gallery-videos']){
        const group=document.getElementById(id);group.hidden=![...group.querySelectorAll('[data-category]')].some(el=>!el.hidden);
      }
      count.textContent=visible+' '+(visible===1?'look':'looks');
    };
    buttons.forEach(btn=>btn.addEventListener('click',()=>apply(btn.dataset.filter)));
    toolbar.hidden=false;apply('All');
  }
  const form=document.getElementById('quote-form');
  if(!form)return;
  const field=name=>form.elements.namedItem(name);
  const params=new URL(location.href).searchParams;
  const requested=params.get('style');
  const look=field('look');
  const reference=params.get('look');
  if(look&&reference&&Array.from(look.options).some(o=>o.value===reference))look.value=reference;
  const styles=field('style');
  if(requested&&Array.from(styles.options).some(o=>o.value===requested))styles.value=requested;
  const date=field('date');
  const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Detroit',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(x=>[x.type,x.value]));
  date.min=`${p.year}-${p.month}-${p.day}`;
  const result=document.getElementById('quote-result'), message=document.getElementById('quote-message'), send=document.getElementById('send-text');
  const status=document.getElementById('copy-status');
  // All SMS actions leave sending to the customer; no data is posted to the website.
  const smsUri=body=>{
    const ios=/iPhone|iPad|iPod/i.test(navigator.userAgent)||(/Macintosh/i.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
    return 'sms:+12483361670'+(ios?'&':'?')+'body='+encodeURIComponent(body);
  };
  const selectedLabel=select=>{
    if(!select?.value)return '';
    return Array.from(select.options).find(o=>o.value===select.value)?.text||'';
  };
  const quickMessage=document.getElementById('quick-message'),quickSend=document.getElementById('quick-send');
  const quickCopy=document.getElementById('quick-copy'),quickStatus=document.getElementById('quick-status');
  function updateQuick(){
    if(!quickMessage||!quickSend)return;
    const style=selectedLabel(styles), ref=selectedLabel(look);
    const lines=["Hello Fallou's! I'd like to ask about braiding prices and appointment availability."];
    if(style)lines.push('Style: '+style);
    if(ref)lines.push('Gallery reference: '+ref+' ('+look.value+')');
    quickMessage.value=lines.join('\n');
    quickMessage.rows=lines.length>1?4:3;
    quickSend.href=smsUri(quickMessage.value);
    const mobileText=document.querySelector?.('.mobile-actions a[href^="sms:"]');
    if(mobileText)mobileText.href=quickSend.href;
    if(quickStatus)quickStatus.textContent='Your messaging app opens; you send the message when ready.';
  }
  updateQuick();
  if(quickCopy){
    quickCopy.hidden=false;
    quickCopy.addEventListener('click',async()=>{
      try{await navigator.clipboard.writeText(quickMessage.value);quickStatus.textContent='Message copied. Text it to (248) 336-1670.';}
      catch{quickMessage.focus();quickMessage.select();quickStatus.textContent='Copy the selected message, then text it to (248) 336-1670.';}
    });
  }
  function hidePreview(){result.hidden=true;status.textContent='';}
  form.addEventListener('change',event=>{if(event?.target===styles||event?.target===look)updateQuick();});
  form.addEventListener('input',hidePreview);
  form.addEventListener('submit',event=>{
    event.preventDefault();if(!form.reportValidity())return;
    const style=selectedLabel(styles);
    const values=[['Name',field('name').value.trim()],['Style',style],['Size',field('size').value],['Length',field('length').value],['Hair',field('hair').value],['Preferred date',date.value],['Preferred time',field('time').value],['Phone',field('phone').value.trim()],['Notes',field('notes').value.trim()]];
    if(look?.value){const selected=Array.from(look.options).find(o=>o.value===look.value);if(selected)values.splice(2,0,['Gallery reference',selected.text+' ('+look.value+')']);}
    const lines=['Hello Fallou’s! I’d like to request a braiding quote and appointment.',...values.filter(x=>x[1]).map(([k,v])=>`${k}: ${v}`),'Please confirm price and availability. Thank you!'];
    message.value=lines.join('\n');
    send.href=smsUri(message.value);
    result.hidden=false;status.textContent='';message.focus();
  });
  document.getElementById('copy-message').addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText(message.value);status.textContent='Message copied. Paste it into your messaging app and send it to (248) 336-1670.';}
    catch{message.focus();message.select();status.textContent='Select and copy the message manually, then text it to (248) 336-1670.';}
  });
  document.getElementById('prepare-text')?.removeAttribute('disabled');
})();
