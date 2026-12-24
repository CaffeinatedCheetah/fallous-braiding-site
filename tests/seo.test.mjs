import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const base='https://fallousafricanhairbraiding.com';
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const sitemap=read('sitemap.xml');
const urls=[...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
const fileFor=url=>path.join(root,url==='/'?'index.html':url.replace(/^\//,'')+'index.html');
const titles=new Set(),descriptions=new Set();

test('17 distinct production pages, canonical and sitemap, accurate local business data',()=>{
 assert.equal(urls.length,17);assert.equal(new Set(urls).size,urls.length);
 for(const url of urls){assert.ok(url.startsWith(base+'/'));const pathname=new URL(url).pathname;const html=fs.readFileSync(fileFor(pathname),'utf8');
  const title=html.match(/<title>(.*?)<\/title>/)[1],description=html.match(/<meta name="description" content="([^"]+)"/)[1];
  assert.ok(!titles.has(title));titles.add(title);assert.ok(!descriptions.has(description));descriptions.add(description);
  assert.ok(html.includes(`<link rel="canonical" href="${url}">`));assert.ok(html.includes('name="robots" content="index, follow"'));
  assert.equal((html.match(/<h1(?:\s|>)/g)||[]).length,1,pathname);assert.ok(html.includes('Oak Park'));assert.ok(html.includes('13721 W Nine Mile Rd'));
  const schemas=[...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
  assert.equal(schemas[0]['@type'],'HairSalon');assert.equal(schemas[0].telephone,'+12483361670');assert.equal(schemas[0].address.postalCode,'48237');assert.deepEqual(schemas[0].openingHoursSpecification,[{'@type':'OpeningHoursSpecification',dayOfWeek:['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],opens:'09:00',closes:'20:00'}]);assert.ok(!schemas[0].aggregateRating);
  if(pathname.startsWith('/services/')&&pathname!=='/services/')assert.equal(schemas[1]['@type'],'Service');
 }
 assert.match(read('robots.txt'),/Allow: \/\nSitemap: https:\/\/fallousafricanhairbraiding.com\/sitemap.xml/);
 assert.ok(!sitemap.includes('/admin'));assert.ok(!sitemap.includes('fallous-braiding.html'));
});

test('all internal navigation and gallery assets resolve; all photos have meaningful alt',()=>{
 for(const url of urls){const pathname=new URL(url).pathname,html=fs.readFileSync(fileFor(pathname),'utf8');
  for(const match of html.matchAll(/(?:href|src)="(\/[^"#?]*)(?:[^" ]*)"/g)){const target=match[1];let file=path.join(root,target.slice(1));if(target.endsWith('/'))file=path.join(file,'index.html');assert.ok(fs.existsSync(file),`${pathname}: ${target}`)}
  for(const match of html.matchAll(/<img\s[^>]+>/g)){assert.match(match[0],/alt="[^"\d][^"]{9,}"/);assert.ok(!match[0].includes('placeholder'))}
 }
 assert.ok(read('admin.html').includes('fallous-salon-admin-dev.babacar-diop529.workers.dev'));assert.ok(read('admin.html').includes('noindex'));
 assert.ok(!read('admin.html').includes('localStorage'));assert.ok(!read('index.html').includes('admin.html'));
});

test('preview mode generates noindex and no advertised production sitemap',()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'fallous-web-preview-'));fs.copyFileSync(path.join(root,'build-site.mjs'),path.join(tmp,'build-site.mjs'));
 execFileSync(process.execPath,[path.join(tmp,'build-site.mjs')],{env:{...process.env,FALLOUS_PREVIEW:'1'}});
 assert.match(fs.readFileSync(path.join(tmp,'index.html'),'utf8'),/name="robots" content="noindex, nofollow"/);
 assert.ok(!fs.readFileSync(path.join(tmp,'robots.txt'),'utf8').includes('Sitemap:'));
});

test('quote preselection, valid preview, SMS and copy fallback, no false submission',async()=>{
 const handlers={};const fields={name:{value:'Test customer'},style:{value:'',selectedIndex:1,options:[{value:'',text:'Choose'},{value:'knotless-braids',text:'Knotless braids'}]},size:{value:'Medium'},length:{value:'Waist'},hair:{value:'I will bring hair'},date:{value:'2026-12-29'},time:{value:'Morning'},phone:{value:''},notes:{value:'Color 1B'}};
 const result={hidden:true},message={value:'',focus(){},select(){}},send={href:''},status={textContent:''},copy={addEventListener(_,f){handlers.copy=f}};
 let valid=true;const form={elements:{namedItem:n=>fields[n]},addEventListener:(n,f)=>handlers[n]=f,reportValidity:()=>valid};
 const document={getElementById:id=>({'quote-form':form,'quote-result':result,'quote-message':message,'send-text':send,'copy-status':status,'copy-message':copy})[id]};
 let copied='';vm.runInNewContext(read('assets/site.js'),{document,URL,location:{href:base+'/request-quote/?style=knotless-braids'},Intl,Date,navigator:{userAgent:'Android',clipboard:{writeText:async s=>{copied=s}}}});
 assert.equal(fields.style.value,'knotless-braids');assert.ok(fields.date.min);assert.equal(result.hidden,true);valid=false;handlers.submit({preventDefault(){}});assert.equal(result.hidden,true);valid=true;
 handlers.submit({preventDefault(){}});assert.equal(result.hidden,false);assert.match(message.value,/Style: Knotless braids/);assert.match(message.value,/Length: Waist/);assert.match(message.value,/Please confirm price and availability/);assert.ok(send.href.startsWith('sms:+12483361670?body='));assert.ok(decodeURIComponent(send.href).includes('Color 1B'));
 await handlers.copy();assert.equal(copied,message.value);assert.match(status.textContent,/Message copied/);handlers.input();assert.equal(result.hidden,true);
 assert.match(read('request-quote/index.html'),/does not automatically send or reserve an appointment/);
});


test('owner-confirmed daily hours and walk-in availability match every public page',()=>{
 for(const url of urls){
  const pathname=new URL(url).pathname,html=fs.readFileSync(fileFor(pathname),'utf8');
  if(pathname!=='/book/')assert.ok(html.includes('Daily · 9 AM–8 PM'),pathname+' footer');
  assert.doesNotMatch(html,/10:30 AM–5 PM|9:30 AM–5 PM/);
  if(html.includes('class="hours-card"')){
   assert.ok(html.includes('<dt>Monday–Sunday</dt><dd>9 AM–8 PM</dd>'),pathname+' hours card');
   assert.match(html,/Walk-ins welcome; contact us for availability/);
  }
 }
 assert.match(read('index.html'),/Daily 9 AM–8 PM · Walk-ins welcome/);
 assert.match(read('contact/index.html'),/<dt>Monday–Sunday<\/dt><dd>9 AM–8 PM<\/dd>/);
});
