import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const gallery=read('gallery/index.html');
const client=read('assets/site.js');

test('16 real photo cards, 4 on-demand silent-video assets, every reference is unique and quote-compatible',()=>{
 const refs=[...gallery.matchAll(/href="\/request-quote\/\?style=([^"&]+)&amp;look=([^"]+)"/g)];
 assert.equal(refs.length,20);
 assert.equal(new Set(refs.map(m=>m[2])).size,20);
 const quote=read('request-quote/index.html');
 for(const [,style,id] of refs){
   assert.ok(quote.includes('value="'+style+'"'),style);
   assert.ok(quote.includes('value="'+id+'"'),id);
   assert.ok(gallery.includes('id="look-'+id+'"'));
 }
 assert.equal((gallery.match(/<figure class="gallery-card"/g)||[]).length,16);
 const videos=[...gallery.matchAll(/<video controls playsinline preload="none" poster="([^"]+)"[^>]*><source src="([^"]+)"/g)];
 assert.equal(videos.length,4);
 for(const [,poster,src] of videos){
   assert.ok(fs.statSync(path.join(root,poster.slice(1))).size<100000);
   const bytes=fs.readFileSync(path.join(root,src.slice(1)));
   assert.ok(bytes.length<2500000,src);assert.equal(bytes.subarray(4,8).toString(),'ftyp');
 }
 assert.ok(!/<video[^>]+autoplay/.test(gallery));
});

test('filter buttons show the correct gallery sections, update counts and pause hidden clips',()=>{
 const makeButton=filter=>({dataset:{filter},pressed:'',setAttribute(n,v){this.pressed=v},addEventListener(n,f){this.click=f}});
 const buttons=['All','Individual braids','Cornrows & updos','Curls & color','Twists'].map(makeButton);
 const el=(category,video=false)=>({dataset:{category},hidden:false,pauseCount:0,querySelector(){return video?{pause:()=>this.pauseCount++}:null}});
 const photo=[el('Individual braids'),el('Twists'),el('Curls & color')],video=[el('Curls & color',true)],all=[...photo,...video];
 const group=entries=>({hidden:false,querySelectorAll:()=>entries});
 const pg=group(photo),vg=group(video),count={textContent:''};
 const toolbar={hidden:true,querySelectorAll:()=>buttons};
 const document={getElementById:id=>({'gallery-toolbar':toolbar,'gallery-count':count,'gallery-photos':pg,'gallery-videos':vg})[id],querySelectorAll:()=>all};
 vm.runInNewContext(client,{document});
 assert.equal(toolbar.hidden,false);assert.equal(count.textContent,'4 looks');
 buttons[4].click();assert.equal(count.textContent,'1 look');assert.equal(buttons[4].pressed,'true');
 assert.equal(pg.hidden,false);assert.equal(vg.hidden,true);assert.equal(video[0].pauseCount,1);
 buttons[3].click();assert.equal(count.textContent,'2 looks');assert.equal(vg.hidden,false);
 buttons[0].click();assert.ok(all.every(e=>!e.hidden));
});

test('gallery reference preselects and is included in SMS; unknown IDs are ignored',()=>{
 const run=(ref)=>{
  const listeners={};
  const values={name:{value:'Test'},style:{value:'',selectedIndex:1,options:[{value:'',text:'Choose'},{value:'boho-braids',text:'Boho braids'}]},look:{value:'',options:[{value:'',text:'None'},{value:'long-boho-curl-braids',text:'Long braids with loose curls'}]},size:{value:''},length:{value:''},hair:{value:''},date:{value:''},time:{value:''},phone:{value:''},notes:{value:''}};
  const form={elements:{namedItem:n=>values[n]},addEventListener:(n,f)=>listeners[n]=f,reportValidity:()=>true};
  const message={value:'',focus(){}},send={},result={},status={},copy={addEventListener(){}};
  const document={getElementById:id=>({'quote-form':form,'quote-message':message,'send-text':send,'quote-result':result,'copy-status':status,'copy-message':copy})[id]};
  vm.runInNewContext(client,{document,URL,location:{href:'https://example.com/request-quote/?style=boho-braids&look='+ref},Intl,Date,navigator:{userAgent:'Android'}});
  listeners.submit({preventDefault(){}});
  return {values,message,send};
 };
 const good=run('long-boho-curl-braids');
 assert.equal(good.values.style.value,'boho-braids');
 assert.equal(good.values.look.value,'long-boho-curl-braids');
 assert.match(good.message.value,/Gallery reference: Long braids with loose curls \(long-boho-curl-braids\)/);
 assert.ok(decodeURIComponent(good.send.href).includes('long-boho-curl-braids'));
 const bad=run('unknown');assert.equal(bad.values.look.value,'');assert.ok(!bad.message.value.includes('Gallery reference'));
});

test('image sitemap references real local assets; boho and cornrows have relevant imagery',()=>{
 const sitemap=read('sitemap.xml');
 const names=[...sitemap.matchAll(/<image:loc>https:\/\/fallousafricanhairbraiding\.com(.*?)<\/image:loc>/g)].map(m=>m[1]);
 assert.ok(new Set(names).size>=16);
 for(const name of names)assert.ok(fs.existsSync(path.join(root,name.slice(1))),name);
 for(const [slug,photo] of [['boho-braids','long-boho-curl-braids'],['cornrows','curved-cornrows']]){
  const page=read('services/'+slug+'/index.html');
  assert.ok(page.includes('property="og:image" content="https://fallousafricanhairbraiding.com/assets/photos/'+photo+'.webp"'));
  assert.ok(page.includes('Salon inspiration'));
  assert.ok(page.includes('BreadcrumbList'));
 }
 assert.ok(read('services/knotless-braids/index.html').includes('ask us to confirm the technique'));
});
