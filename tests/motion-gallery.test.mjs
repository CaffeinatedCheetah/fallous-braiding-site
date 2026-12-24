import assert from 'node:assert/strict';
import {test} from 'node:test';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const gallery=read('gallery/index.html');
test('V2.6 shows 13 actual video cards ahead of existing photos and includes gallery-only preview script',()=>{
 assert.ok(gallery.indexOf('id="gallery-videos"')<gallery.indexOf('id="gallery-photos"'));
 assert.match(gallery,/id="motion-preview-toggle"/);
 assert.equal((gallery.match(/<video controls playsinline preload="none" poster="[^"]+" muted/g)||[]).length,13);
 assert.equal((gallery.match(/\/assets\/clips\/salon-[^"]+\.mp4" type="video\/mp4"/g)||[]).length,9);
 assert.match(gallery,/\/assets\/motion-gallery\.js/);
 assert.doesNotMatch(read('index.html'),/\/assets\/motion-gallery\.js/);
});
function setup({reduced=false,saveData=false}={}){
 let callback,reduceChange,visibilityChange;
 const button={hidden:true,listener:null,setAttribute(k,v){this[k]=v},addEventListener(k,v){this.listener=v},click(){this.listener()}};
 const make=()=>({paused:true,loop:false,muted:false,card:{hidden:false},listeners:{},closest(){return this.card},addEventListener(k,v){this.listeners[k]=v},play(){this.paused=false;this.listeners.play?.();return Promise.resolve()},pause(){if(this.paused)return;this.paused=true;this.listeners.pause?.()}});
 const a=make(),b=make(),videos=[a,b];
 const group={querySelectorAll:()=>videos};
 const media={matches:reduced,addEventListener(k,v){reduceChange=v}};
 const document={hidden:false,getElementById:id=>id==='gallery-videos'?group:id==='motion-preview-toggle'?button:null,addEventListener(k,v){visibilityChange=v}};
 class IntersectionObserver{constructor(cb){callback=cb}observe(){}}
 vm.runInNewContext(read('assets/motion-gallery.js'),{document,window:{IntersectionObserver,matchMedia:()=>media},navigator:{connection:{saveData}},IntersectionObserver});
 const intersect=(x,y)=>callback([{target:a,intersectionRatio:x},{target:b,intersectionRatio:y}]);
 return {a,b,button,document,intersect,hide(){document.hidden=true;visibilityChange()},reduce(){reduceChange({matches:true})}};
}
test('one visible video animates, scroll pauses it and starts another; manual pause does not restart',()=>{
 const {a,b,button,intersect}=setup();
 assert.equal(button.hidden,false);assert.equal(button['aria-pressed'],'true');
 intersect(.9,.8);assert.equal(a.paused,false);assert.equal(a.loop,true);assert.equal(a.muted,true);assert.equal(b.paused,true);
 intersect(.1,.9);assert.equal(a.paused,true);assert.equal(a.loop,false);assert.equal(b.paused,false);
 b.pause();assert.equal(button['aria-pressed'],'false');
 intersect(.9,.9);assert.equal(a.paused,true);assert.equal(b.paused,true);
 button.click();assert.equal(a.paused,false);assert.equal(button['aria-pressed'],'true');
 button.click();assert.equal(a.paused,true);
});
test('reduced motion and data saver start off; real manual playback is allowed',()=>{
 for(const config of [{reduced:true},{saveData:true}]){
  const {a,b,button,intersect}=setup(config);
  intersect(1,1);assert.equal(button['aria-pressed'],'false');assert.equal(a.paused,true);
  a.play();assert.equal(a.paused,false);b.play();assert.equal(a.paused,true);assert.equal(b.paused,false);
 }
});
test('filtered and background videos pause; changing to reduced motion stops automatic preview',()=>{
 const {a,b,intersect,button,hide,reduce}=setup();
 intersect(1,.6);a.card.hidden=true;a.pause();assert.equal(b.paused,false);
 hide();assert.equal(b.paused,true);
 reduce();assert.equal(button['aria-pressed'],'false');
});
