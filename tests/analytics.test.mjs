import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const client=read('assets/analytics.js');
const origin='https://fallousafricanhairbraiding.com',id='G-1K0R2TDGXR';
function setup({href=origin+'/request-quote/?utm_source=google&utm_medium=organic&utm_campaign=gbp_post&name=PrivateName&phone=5555550000',choice=null,storageFails=false,canonicalPath='/request-quote/',referrer='https://www.google.com/search?q=private-query',session=new Map()}={}){
 const handlers={},scripts=[],saved=[],cookieWrites=[];
 const element=name=>({id:name,hidden:true,addEventListener(n,f){handlers[name+'-'+n]=f},focus(){},scrollIntoView(){},contains(){return false}});
 const nodes=Object.fromEntries(['analytics-notice','analytics-settings','analytics-accept','analytics-decline'].map(n=>[n,element(n)]));
 const document={title:'Text Fallou’s',referrer,
   querySelector:()=>({href:origin+canonicalPath}),getElementById:n=>nodes[n],
   addEventListener:(n,f)=>handlers[n]=f,
   createElement:()=>({}),head:{appendChild:s=>scripts.push(s)},
   get cookie(){return '_ga=some-value; _ga_1K0R2TDGXR=other; unrelated=keep'},set cookie(v){cookieWrites.push(v)}};
 const window={};
 const localStorage={getItem(){if(storageFails)throw Error('disabled');return choice;},setItem(k,v){if(storageFails)throw Error('disabled');saved.push([k,v]);}};
 const sessionStorage={getItem:k=>session.get(k)||null,setItem:(k,v)=>session.set(k,v),removeItem:k=>session.delete(k)};
 vm.runInNewContext(client,{window,document,localStorage,sessionStorage,location:new URL(href),URL,Date});
 const action=(name)=>handlers[name+'-click']();
 const click=(href,{id='',gallery=false,tagName='A'}={})=>handlers.click({target:{closest:()=>({id,tagName,getAttribute:()=>href,classList:{contains:()=>gallery}})}});
 const calls=()=>Array.from(window.dataLayer||[],args=>Array.from(args));
 return {window,scripts,saved,cookieWrites,nodes,action,click,calls,handlers,session};
}
test('all 17 production pages load only local consent controller, legacy/admin do not',()=>{
 const pages=[...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
 assert.equal(pages.length,17);
 for(const url of pages){
   const html=read(url==='/'?'index.html':url.slice(1)+'index.html');
   assert.match(html,/<script defer src="\/assets\/analytics.js"><\/script>/);
   assert.match(html,/id="analytics-notice"[^>]* hidden/);
   assert.match(html,/id="analytics-settings" hidden/);
   assert.doesNotMatch(html,/googletagmanager\.com|GTM-WXFGZNBP/);
 }
 assert.doesNotMatch(read('admin.html'),/analytics.js/);
 assert.match(read('privacy/index.html'),/analytics cookies only after/);
});
test('visitor can decline with no analytics network activity; saved opt-out persists',()=>{
 for(const choice of [null,'decline']){
  const x=setup({choice});
  assert.equal(x.window['ga-disable-'+id],true);assert.equal(x.scripts.length,0);
  assert.equal(x.nodes['analytics-notice'].hidden,choice==='decline');
  x.click('sms:+12483361670?body=PrivateName');
  assert.equal(x.calls().length,0);
  x.action('analytics-decline');
  assert.equal(x.scripts.length,0);assert.equal(x.nodes['analytics-notice'].hidden,true);
  assert.ok(x.cookieWrites.every(v=>!v.startsWith('unrelated=')));
 }
});
test('explicit permission loads one GA tag, sends one sanitized page view and only fixed click events',()=>{
 const x=setup();
 x.action('analytics-accept');
 assert.equal(x.window['ga-disable-'+id],false);
 assert.equal(x.scripts.length,1);assert.equal(x.scripts[0].src,'https://www.googletagmanager.com/gtag/js?id='+id);
 const config=x.calls().find(c=>c[0]==='config');
 assert.equal(config[1],id);assert.equal(config[2].send_page_view,false);assert.equal(config[2].allow_google_signals,false);
 assert.equal(config[2].page_location,origin+'/request-quote/?utm_source=google&utm_medium=organic&utm_campaign=gbp_post');
 assert.equal(config[2].page_referrer,'https://www.google.com/');
 x.click('tel:+12483361670');
 x.click('sms:+12483361670?body=PrivateName%20Phone%205555550000');
 x.click('https://www.google.com/maps/dir/?api=1&destination_place_id=ChIJtyzWzy7JJIgRGAJhzdibLGo');
 x.click('/request-quote/?style=knotless-braids');
 x.click('/request-quote/?style=box-braids&look=PrivateName',{gallery:true});
 x.click('/request-quote/?style=PrivateName');
 x.click('',{id:'prepare-text',tagName:'BUTTON'});
 x.click('',{id:'quick-copy',tagName:'BUTTON'});
 x.click('https://www.facebook.com/private/PrivateName');
 const ev=x.calls().filter(c=>c[0]==='event');
 assert.deepEqual(ev.map(c=>c[1]),['page_view','call_click','sms_click','directions_click','quote_start','gallery_inquiry','quote_start','quote_preview_click','sms_copy_click']);
 assert.equal(ev[4][2].braid_style,'knotless-braids');
 assert.equal(ev[5][2].braid_style,'box-braids');
 assert.equal(ev[6][2].braid_style,undefined);
 assert.doesNotMatch(JSON.stringify(x.calls()),/PrivateName|5555550000|private-query|sms:|tel:|link_url/);
 x.action('analytics-accept');assert.equal(x.scripts.length,1);assert.equal(x.calls().filter(c=>c[1]==='page_view').length,1);
});
test('preferences persist, revocation prevents further custom events, storage failure defaults off',()=>{
 const x=setup({choice:'allow'});assert.equal(x.scripts.length,1);
 x.action('analytics-settings');assert.equal(x.nodes['analytics-notice'].hidden,false);
 x.action('analytics-decline');assert.equal(x.window['ga-disable-'+id],true);
 const count=x.calls().length;x.click('tel:+12483361670');assert.equal(x.calls().length,count);
 assert.ok(x.cookieWrites.some(v=>v.startsWith('_ga=')));
 const blocked=setup({storageFails:true});assert.equal(blocked.scripts.length,0);
 blocked.action('analytics-decline');assert.equal(blocked.scripts.length,0);
});
test('preview or localhost never load Analytics, even with stored permission',()=>{
 for(const href of ['https://deploy-preview-1--site.netlify.app/','http://localhost:8000/']){
 const x=setup({href,choice:'allow'});assert.equal(x.scripts.length,0);assert.equal(x.calls().length,0);
 }
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'fallous-analytics-preview-'));
 fs.copyFileSync(path.join(root,'build-site.mjs'),path.join(tmp,'build-site.mjs'));
 execFileSync(process.execPath,[path.join(tmp,'build-site.mjs')],{env:{...process.env,FALLOUS_PREVIEW:'1'}});
 assert.doesNotMatch(fs.readFileSync(path.join(tmp,'index.html'),'utf8'),/assets\/analytics\.js|analytics-notice/);
});

test('Google Business Profile attribution is allowed only for approved campaign values',()=>{
 const x=setup({href:origin+'/?utm_source=google&utm_medium=organic&utm_campaign=gbp_profile&phone=5555550000',choice:'allow'});
 const config=x.calls().find(c=>c[0]==='config');
 assert.equal(new URL(config[2].page_location).searchParams.get('utm_campaign'),'gbp_profile');
 assert.doesNotMatch(JSON.stringify(x.calls()),/5555550000/);
 const y=setup({href:origin+'/?utm_campaign=PrivateName',choice:'allow'});
 assert.doesNotMatch(JSON.stringify(y.calls()),/PrivateName/);
});

test('booking funnel signals require consent and never include booking fields or references',()=>{
 const x=setup({canonicalPath:'/book/',href:origin+'/book/?name=PrivateName&phone=5555550000&ref=FAL-123',choice:null});
 assert.equal(x.nodes['analytics-notice'].hidden,true);assert.equal(x.scripts.length,0);
 x.handlers['fallous:booking_confirmed']({detail:{name:'PrivateName',phone:'5555550000',reference:'FAL-123'}});
 assert.equal(x.calls().length,0);
 x.action('analytics-accept');x.click('/book/?style=box-braids&name=PrivateName');
 for(const e of ['booking_availability_loaded','booking_time_selected','booking_confirmed'])x.handlers['fallous:'+e]({detail:{name:'PrivateName',phone:'5555550000',reference:'FAL-123'}});
 assert.deepEqual(x.calls().filter(c=>c[0]==='event').map(c=>c[1]),['page_view','booking_start','booking_availability_loaded','booking_time_selected','booking_confirmed']);
 assert.doesNotMatch(JSON.stringify(x.calls()),/PrivateName|5555550000|FAL-123/);
 x.action('analytics-decline');const n=x.calls().length;x.handlers['fallous:booking_confirmed']();assert.equal(x.calls().length,n);
});

test('approved paid and organic campaign tuples retain attribution through the checkout only after consent',()=>{
 const session=new Map();
 const landing=setup({href:origin+'/?utm_source=google&utm_medium=cpc&utm_campaign=search_local&gclid=SECRET_CLICK&name=PrivateName',canonicalPath:'/',session});
 assert.equal(session.size,0);assert.equal(landing.scripts.length,0);
 landing.action('analytics-accept');
 assert.equal(session.size,1);
 const checkout=setup({href:origin+'/book/?style=box-braids&phone=5555550000',canonicalPath:'/book/',referrer:origin+'/',choice:'allow',session});
 checkout.handlers['fallous:booking_confirmed']({detail:{reference:'FAL-123'}});
 const ev=checkout.calls().find(c=>c[1]==='booking_confirmed');
 assert.equal(ev[2].page_location,origin+'/book/?utm_source=google&utm_medium=cpc&utm_campaign=search_local');
 assert.doesNotMatch(JSON.stringify([landing.calls(),checkout.calls(),[...session]]),/SECRET_CLICK|PrivateName|5555550000|FAL-123/);
 checkout.action('analytics-decline');assert.equal(session.size,0);
 const later=setup({href:origin+'/book/',canonicalPath:'/book/',referrer:origin+'/',choice:'decline',session});
 assert.equal(later.scripts.length,0);assert.equal(session.size,0);
});
test('invalid, mixed and incomplete campaign tuples never transmit and a new external visit discards stale attribution',()=>{
 for(const query of ['utm_source=google&utm_medium=paid_social&utm_campaign=local_styles','utm_source=tiktok&utm_medium=social&utm_campaign=gbp_post','utm_source=instagram&utm_medium=social','utm_source=google&utm_medium=cpc&utm_campaign=PrivateName']){
  const session=new Map([['fallous-campaign-v1',JSON.stringify(['google','cpc','search_local'])]]);
  const x=setup({href:origin+'/?'+query,canonicalPath:'/',choice:'allow',session});
  assert.equal(x.calls().find(c=>c[0]==='config')[2].page_location,origin+'/');
  assert.equal(session.size,0);
 }
 for(const tuple of [['instagram','social','ig_bio'],['tiktok','social','tiktok_bio'],['facebook','paid_social','local_styles'],['yelp','referral','directory_profile']]){
  const query=new URLSearchParams({utm_source:tuple[0],utm_medium:tuple[1],utm_campaign:tuple[2]});
  const x=setup({href:origin+'/?'+query,canonicalPath:'/',choice:'allow'});
  assert.equal(x.calls().find(c=>c[0]==='config')[2].page_location,origin+'/?'+query);
 }
});
test('withdrawal or unknown consent clears any saved campaign without loading analytics',()=>{
 for(const choice of [null,'decline']){
  const session=new Map([['fallous-campaign-v1',JSON.stringify(['google','cpc','search_local'])]]);
  const x=setup({choice,session});
  assert.equal(session.size,0);assert.equal(x.scripts.length,0);
 }
});


test('direct Google Ads booking visits offer optional consent and track only after permission',()=>{
 const href=origin+'/book/?utm_source=google&utm_medium=cpc&utm_campaign=search_local&gclid=SECRET_CLICK&phone=5555550000';
 const x=setup({href,canonicalPath:'/book/',choice:null});
 assert.equal(x.nodes['analytics-notice'].hidden,false);assert.equal(x.scripts.length,0);
 x.handlers['fallous:booking_confirmed']();assert.equal(x.calls().length,0);
 x.action('analytics-accept');assert.equal(x.nodes['analytics-notice'].hidden,true);
 x.handlers['fallous:booking_confirmed']({detail:{reference:'FAL-123'}});
 const ev=x.calls().find(c=>c[1]==='booking_confirmed');
 assert.equal(ev[2].page_location,origin+'/book/?utm_source=google&utm_medium=cpc&utm_campaign=search_local');
 assert.doesNotMatch(JSON.stringify(x.calls()),/SECRET_CLICK|5555550000|FAL-123/);
 const y=setup({href,canonicalPath:'/book/',choice:null});y.action('analytics-decline');
 y.handlers['fallous:booking_confirmed']();assert.equal(y.scripts.length,0);assert.equal(y.calls().length,0);
 const z=setup({href,canonicalPath:'/book/',choice:'decline'});assert.equal(z.nodes['analytics-notice'].hidden,true);assert.equal(z.scripts.length,0);
 const organic=setup({href:origin+'/book/',canonicalPath:'/book/',choice:null});assert.equal(organic.nodes['analytics-notice'].hidden,true);
 const invalid=setup({href:origin+'/book/?utm_source=google&utm_medium=cpc&utm_campaign=unknown',canonicalPath:'/book/',choice:null});assert.equal(invalid.nodes['analytics-notice'].hidden,true);
});
test('all public social links use the actual salon TikTok account',()=>{
 const pages=[...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
 for(const url of pages.filter(p=>p!=='/book/')){
  const html=read(url==='/'?'index.html':url.slice(1)+'index.html');
  assert.match(html,/https:\/\/www\.tiktok\.com\/@fallous_oakparkmichigan"/);
  assert.doesNotMatch(html,/https:\/\/www\.tiktok\.com\/@fallous_oakparkmi"/);
 }
});
