import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const client=read('assets/site.js');
const base='https://fallousafricanhairbraiding.com';
function setup({query='',userAgent='Android',maxTouchPoints=0,clipboard=true}={}){
 const handlers={},copies=[];
 const field=value=>({value});
 const fields={name:field(''),style:{value:'',options:[{value:'',text:'Choose'},{value:'custom-braiding',text:'Custom braiding'},{value:'box-braids',text:'Box braids'}]},
 look:{value:'',options:[{value:'',text:'None'},{value:'copper-curly-end-braids',text:'Copper braids with curly ends'}]},
 size:field(''),length:field(''),hair:field(''),date:field(''),time:field(''),phone:field(''),notes:field('')};
 const makeMessage=()=>({value:'',focused:false,selected:false,focus(){this.focused=true},select(){this.selected=true}});
 const message=makeMessage(),quickMessage=makeMessage(),quickSend={},send={},status={},quickStatus={},result={hidden:true};
 const quickCopy={hidden:true,addEventListener(n,f){handlers.quickCopy=f}};
 const copy={addEventListener(n,f){handlers.copy=f}};
 const prepare={disabled:true,removeAttribute(n){assert.equal(n,'disabled');this.disabled=false}};
 const form={elements:{namedItem:n=>fields[n]},addEventListener:(n,f)=>handlers[n]=f,reportValidity:()=>true};
 const document={getElementById:id=>({'quote-form':form,'quote-result':result,'quote-message':message,'send-text':send,'copy-status':status,'copy-message':copy,'quick-message':quickMessage,'quick-send':quickSend,'quick-copy':quickCopy,'quick-status':quickStatus,'prepare-text':prepare})[id]};
 const navigator={userAgent,maxTouchPoints,clipboard:clipboard?{writeText:async s=>copies.push(s)}:undefined};
 vm.runInNewContext(client,{document,URL,location:{href:base+'/request-quote/'+query},Intl,Date,navigator,fetch(){throw new Error('No network submission allowed')}});
 return {fields,handlers,message,quickMessage,quickSend,send,status,quickStatus,result,quickCopy,prepare,copies};
}
test('direct text works with no form fields and never submits or confirms an appointment',()=>{
 const x=setup();
 assert.equal(x.quickCopy.hidden,false);assert.equal(x.prepare.disabled,false);assert.equal(x.result.hidden,true);
 assert.match(x.quickSend.href,/^sms:\+12483361670\?body=/);
 assert.match(x.quickMessage.value,/appointment availability/);assert.doesNotMatch(x.quickMessage.value,/Name:|Style:|Gallery reference:/);
 assert.equal(decodeURIComponent(x.quickSend.href.split('body=')[1]),x.quickMessage.value);
 assert.match(x.quickStatus.textContent,/you send the message/);
 x.handlers.submit({preventDefault(){}});
 assert.equal(x.result.hidden,false);assert.doesNotMatch(x.message.value,/Name:|Style:|Choose/);
});
test('service and gallery preselection appear in the quick text without completing the form',()=>{
 const x=setup({query:'?style=custom-braiding&look=copper-curly-end-braids'});
 assert.match(x.quickMessage.value,/Style: Custom braiding/);
 assert.match(x.quickMessage.value,/Copper braids with curly ends \(copper-curly-end-braids\)/);
 x.fields.style.value='box-braids';x.handlers.change({target:x.fields.style});
 assert.match(x.quickMessage.value,/Style: Box braids/);
 x.fields.look.value='';x.handlers.change({target:x.fields.look});assert.doesNotMatch(x.quickMessage.value,/Gallery reference:/);
 const unknown=setup({query:'?style=invalid&look=invalid'});assert.doesNotMatch(unknown.quickMessage.value,/invalid|Style:|Gallery reference:/);
});
test('mobile messaging URI variants and clipboard fallback',async()=>{
 for(const device of [{userAgent:'iPhone'},{userAgent:'Macintosh',maxTouchPoints:5}]){
  const x=setup(device);assert.match(x.quickSend.href,/^sms:\+12483361670&body=/);
 }
 const x=setup();await x.handlers.quickCopy();assert.equal(x.copies[0],x.quickMessage.value);assert.match(x.quickStatus.textContent,/Message copied/);
 const y=setup({clipboard:false});await y.handlers.quickCopy();assert.ok(y.quickMessage.focused&&y.quickMessage.selected);assert.match(y.quickStatus.textContent,/Copy the selected message/);
});
test('every public page has a native text and call option; quote page works progressively',()=>{
 const urls=[...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
 assert.equal(urls.length,17);
 for(const u of urls){
  const html=read(u==='/'?'index.html':u.slice(1)+'index.html');
  if(u!=='/book/')assert.match(html,/<div class="mobile-actions"><a href="tel:\+12483361670">Call<\/a><a href="sms:\+12483361670">Text<\/a><a class="mobile-book" href="\/book\/">Book<\/a><a href="https:\/\/www\.google\.com\/maps\/dir\/\?[^\"]*destination_place_id=ChIJtyzWzy7JJIgRGAJhzdibLGo">Directions<\/a><\/div>/);
  assert.match(html,/href="sms:\+12483361670">Text the salon<\/a>/);
 }
 const quote=read('request-quote/index.html');
 assert.ok(quote.indexOf('id="quick-send"')<quote.indexOf('id="quote-form"'));
 assert.match(quote,/id="quick-send" href="sms:\+12483361670"/);
 assert.match(quote,/id="prepare-text" class="button primary" disabled/);
 assert.match(quote,/does not automatically send or reserve an appointment/);
 assert.match(quote,/An inquiry is not a confirmed appointment/);
 assert.doesNotMatch(quote,/<form[^>]+action=/);
});
