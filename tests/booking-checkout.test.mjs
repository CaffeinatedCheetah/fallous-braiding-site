import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {webcrypto} from 'node:crypto';
const script=fs.readFileSync(new URL('../assets/booking.js',import.meta.url),'utf8');
const origin='https://fallousafricanhairbraiding.com';
function setup({configured=true}={}){
 const events=[],requests=[],handlers={},labels=[],all=[];
 const el=(extras={})=>({hidden:true,disabled:true,textContent:'',setAttribute(k,v){this[k]=v},addEventListener(n,fn){this[n]=fn},...extras});
 const options=[{value:'',text:'Choose a hairstyle'},{value:'box-braids',text:'Box braids'}],style=el({options,value:''}),day=el({value:'',checkValidity:()=>true});
 Object.defineProperty(style,'selectedIndex',{get(){return options.findIndex(o=>o.value===style.value)}});
 const groups=['Morning','Afternoon','Evening'].map((name,i)=>{
  const arr=(i===0?[['09:15','9:15 AM'],['09:35','9:35 AM']]:i===1?[['12:15','12:15 PM']]:[['18:55','6:55 PM']]).map(([value,text])=>{const label=el();labels.push(label);const e=el({value,name:'booking-time',nextElementSibling:{textContent:text},checked:false,closest:()=>label});all.push(e);return e});
  return el({getAttribute:()=>name,querySelectorAll:()=>arr});
 });
 const dayparts=['Morning','Afternoon','Evening'].map(label=>el({dataset:{daypart:label}}));
 const times=el({querySelectorAll:s=>s==='.slot-group'?groups:dayparts}),details=el(),summary=el(),fields=el(),submit=el(),status=el(),submitStatus=el(),verificationStatus=el(),ref=el(),resultSummary=el(),intro=el(),result=el({querySelector:s=>s==='strong'?ref:resultSummary,focus(){this.focused=true}}),name=el({value:'Fictional Test'}),phone=el({value:'2485550101'});
 const form=el({hidden:false,querySelectorAll:()=>all,addEventListener:(k,v)=>handlers[k]=v,reportValidity:()=>!!(style.value&&name.value&&phone.value),elements:{namedItem:k=>k==='booking-name'?name:phone}});
 const root=el({dataset:{api:configured?'https://api.example.test':'',sitekey:'public-sitekey'},querySelector:()=>intro});
 const nodes={'book-appointment':root,'online-booking-form':form,'booking-fields':fields,'booking-date':day,'booking-style':style,'booking-status':status,'booking-submit':submit,'booking-confirmation':result,'booking-times':times,'booking-details':details,'booking-selection':summary,'booking-submit-status':submitStatus,'booking-verification-status':verificationStatus};
 let verify,available=['09:15','12:15','18:55'],apiResult={status:'confirmed',reference:'FAL-1234567890ABCDEF',date:'2027-01-05',time:'18:55'},fail=false;
 const window={turnstile:{render(_selector,opts){verify=opts;opts.callback('token');return 1},reset(){verify.callback('fresh')}}};
 const document={getElementById:k=>nodes[k],createElement:()=>({}),head:{appendChild:s=>s.onload()},dispatchEvent:e=>events.push(e.type)};
 const fetch=async(url,opts)=>{requests.push([url,opts]);if(url.includes('/availability'))return {ok:!fail,json:async()=>({date:new URL(url).searchParams.get('date'),slots:available})};return {ok:!fail,json:async()=>fail?{error:'Call the salon to arrange.'}:apiResult}};
 vm.runInNewContext(script,{window,document,fetch,URL,Date,Intl,Event,crypto:webcrypto,location:new URL(origin+'/book/?style=box-braids')});
 const change=target=>handlers.change({target}),send=()=>handlers.submit({preventDefault(){}});
 return {day,style,all,labels,groups,dayparts,details,times,summary,status,submit,submitStatus,fields,form,result,ref,resultSummary,events,requests,change,send,setAvailable:a=>{available=a},setFailed:v=>{fail=v},setResult:v=>{apiResult=v}};
}
const settle=()=>new Promise(resolve=>setImmediate(resolve));
test('production checkout preserves service preselection, displays only available daypart, reveals details and summarizes selected time',async()=>{
 const x=setup();assert.equal(x.style.value,'box-braids');assert.equal(x.fields.disabled,false);assert.equal(x.times.hidden,true);assert.equal(x.details.hidden,true);
 x.day.value='2027-01-05';x.change(x.day);await settle();assert.equal(x.times.hidden,false);assert.equal(x.groups[0].hidden,false);assert.equal(x.groups[1].hidden,true);assert.equal(x.labels[1].hidden,true);
 x.dayparts[2].click();assert.equal(x.groups[2].hidden,false);assert.equal(x.groups[0].hidden,true);x.change(x.all[3]);assert.equal(x.details.hidden,false);assert.match(x.summary.textContent,/Box braids.*Jan 5, 2027.*6:55 PM Eastern/);assert.equal(x.submit.disabled,false);
 assert.deepEqual(x.events,['fallous:booking_availability_loaded','fallous:booking_time_selected']);
 await x.send();assert.equal(x.result.hidden,false);assert.equal(x.form.hidden,true);assert.equal(x.ref.textContent,'FAL-1234567890ABCDEF');assert.equal(x.result.focused,true);assert.equal(x.events.at(-1),'fallous:booking_confirmed');assert.equal(x.requests.length,2);await x.send();assert.equal(x.requests.length,2);
});
test('changing date removes selection and prevents stale reservations; rejected confirmation does not show success',async()=>{
 const x=setup();x.day.value='2027-01-05';x.change(x.day);await settle();x.change(x.all[3]);assert.equal(x.details.hidden,false);
 x.day.value='2027-01-06';x.setAvailable([]);x.change(x.day);await settle();assert.equal(x.details.hidden,true);assert.equal(x.times.hidden,true);assert.equal(x.submit.disabled,true);assert.match(x.status.textContent,/No available times/);
 x.day.value='2027-01-05';x.setAvailable(['18:55']);x.change(x.day);await settle();x.change(x.all[3]);x.setFailed(true);await x.send();assert.equal(x.result.hidden,true);assert.equal(x.form.hidden,false);
 assert.match(x.submitStatus.textContent,/Call the salon/);assert.equal(x.events.includes('fallous:booking_confirmed'),false);
 x.setFailed(false);x.setResult({status:'confirmed',reference:'bad',date:'2027-01-05',time:'18:55'});await x.send();assert.equal(x.result.hidden,true);assert.match(x.submitStatus.textContent,/could not be verified/);
});
