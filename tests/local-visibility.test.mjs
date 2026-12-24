import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const place='ChIJtyzWzy7JJIgRGAJhzdibLGo';
const address='13721 W Nine Mile Rd, Oak Park, MI 48237';
const urls=[...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
test('every production page provides exact salon directions and matching HairSalon location data',()=>{
 assert.equal(urls.length,17);
 for(const u of urls){
  const html=read(u==='/'?'index.html':u.slice(1)+'index.html');
  const links=[...html.matchAll(/href="(https:\/\/www\.google\.com\/maps\/[^"]+)"/g)].map(m=>new URL(m[1].replaceAll('&amp;','&')));
  assert.ok(links.length>=(u==='/book/'?1:2),u);
  for(const link of links){
   assert.equal(link.pathname,'/maps/dir/');assert.equal(link.searchParams.get('api'),'1');
   assert.equal(link.searchParams.get('destination_place_id'),place);
   assert.equal(link.searchParams.get('destination'),"Fallou's African Hair Braiding "+address);
  }
  const schema=[...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map(m=>JSON.parse(m[1])).find(s=>s['@type']==='HairSalon');
  assert.equal(schema.geo.latitude,42.4593958);assert.equal(schema.geo.longitude,-83.1838033);
  const map=new URL(schema.hasMap);assert.equal(map.pathname,'/maps/search/');assert.equal(map.searchParams.get('query_place_id'),place);
  if(u!=='/book/')assert.match(html,/<a class="button primary nav-cta" href="\/book\/">Book appointment/);
  assert.ok(!html.includes('Alaska Fish'));
 }
});
test('pricing contains every price in the supplied list, with starting and per-braid qualifiers intact',()=>{
 const html=read('pricing/index.html');
 const entries=[...html.matchAll(/<div class="price-row"><dt>(.*?)<\/dt><dd>(.*?)<\/dd><\/div>/g)].map(m=>[m[1].replace(/<[^>]+>/g,''),m[2]]);
 const expected={
  'Box braids':'From $180','Knotless braids':'From $200','French curl braids':'From $220','Bohemian box braids':'From $200','Bohemian knotless braids':'From $220','Bora Bora braids':'From $240','Miracle knots':'From $180','Cornrows':'From $100','Zillions':'From $180','Sew-in weave':'$130','Kinky twist':'From $180','Senegalese twists':'From $200','Bohemian Senegalese twist':'From $220','Bohemian island twist':'From $230','Passion twist / spring twist':'From $200','Crochet / latch-hook':'From $130','Invisible braids':'From $180','Dreadlocks':'From $60','Sister-locks':'From $600','Faux locs':'From $300','Butterfly locs':'From $350','Micro twist / mini twist':'From $270','Cornrows (no hair added)':'From $30','Goddess braids (underbraids)':'$30 per braid','Comb twist':'From $60','Individual twists (no hair added)':'From $60','Individual braids (no hair added)':'From $60','Individual tree braids':'From $250','Cornrow tree braids':'From $180','Lemonade braids':'From $130','Havana twist':'From $180','Marley twist':'From $180','Feed-in braids (1-7 braids)':'$20 per braid','Feed-in braids (8 or more braids)':'From $160','Stitch braids (1-5 braids)':'$30 per braid','Stitch braids (6 or more braids)':'From $180','Tribal braids':'From $180','Taking down braids':'From $40'
 };
 assert.equal(entries.length,38);assert.deepEqual(Object.fromEntries(entries),expected);
 for(const policy of ['additional charge whenever the salon provides the hair','add $50 unless the braiding hair is already','Each additional color is $20','children ages 6 and older','Clients age 12 and older pay adult prices','additional $5 fee','Zelle has no additional fee','Starting prices are not a binding quote'])assert.ok(html.includes(policy),policy);
 assert.doesNotMatch(html,/reviewing the salon.s official price list/);
});
test('style cards and service pages show verified prices only, with full price list and text quote available',()=>{
 const home=read('index.html'); assert.match(home,/<p class="card-price">From \$180<\/p>/);assert.match(home,/<p class="card-price">From \$200<\/p>/);
 for(const [slug,price] of [['box-braids','From $180'],['knotless-braids','From $200'],['senegalese-twists','From $200'],['boho-braids','From $200'],['cornrows','From $30'],['faux-locs','From $300']]){
  const html=read('services/'+slug+'/index.html');assert.ok(html.includes('<dd>'+price+'</dd>'),slug);assert.match(html,/href="\/pricing\/" class="text-link">See full price list/);
 }
 const children=read('services/childrens-braids/index.html');assert.match(children,/ages 6 and older/);assert.match(children,/age 12 and older pay adult prices/);
 assert.doesNotMatch(read('services/fulani-braids/index.html'),/class="service-prices"/);
});
