import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const base='https://fallousafricanhairbraiding.com';
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const schema=html=>[...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
test('website and salon entities link all nine real services',()=>{
 const all=schema(read('index.html'));
 const salon=all.find(x=>x['@type']==='HairSalon');
 const website=all.find(x=>x['@type']==='WebSite');
 assert.equal(website.publisher['@id'],salon['@id']);
 assert.equal(salon.hasOfferCatalog.itemListElement.length,9);
 for(const {itemOffered:s} of salon.hasOfferCatalog.itemListElement){
  const p=new URL(s.url).pathname.slice(1)+'index.html';
  const service=schema(read(p)).find(x=>x['@type']==='Service');
  assert.equal(service['@id'],s['@id']);
  assert.equal(service.provider['@id'],salon['@id']);
 }
});
test('gallery exposes accurate machine-readable descriptions of all visible photos and clips',()=>{
 const html=read('gallery/index.html');
 const page=schema(html).find(x=>x['@type']==='WebPage');
 assert.equal(page.image.length,16);
 assert.equal(page.associatedMedia.length,13);
 for(const media of [...page.image,...page.associatedMedia]){
  const source=new URL(media.contentUrl).pathname;
  assert.ok(html.includes('src="'+source+'"'));
  assert.ok(media.name&&media.description);
  assert.ok(!media.uploadDate&&!media.creator&&!media.geo);
  assert.ok(fs.existsSync(path.join(root,source.slice(1))));
 }
});
test('public discovery file lists canonical public destinations, preview contains no catalog',()=>{
 const discovery=read('llms.txt');
 assert.match(discovery,/\(248\) 336-1670/);
 assert.ok(discovery.includes(base+'/gallery/'));
 assert.ok(!discovery.includes('/admin'));
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'fallous-discovery-'));
 try{
  fs.copyFileSync(path.join(root,'build-site.mjs'),path.join(tmp,'build-site.mjs'));
  execFileSync(process.execPath,[path.join(tmp,'build-site.mjs')],{env:{...process.env,FALLOUS_PREVIEW:'1'}});
  assert.match(fs.readFileSync(path.join(tmp,'llms.txt'),'utf8'),/preview only/);
  assert.match(fs.readFileSync(path.join(tmp,'index.html'),'utf8'),/noindex, nofollow/);
 }finally{fs.rmSync(tmp,{recursive:true,force:true});}
});
