import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const html=fs.readFileSync(path.join(root,'book/index.html'),'utf8');
test('booking button and exact 30 protected radio slots appear in website',()=>{
 assert.match(fs.readFileSync(path.join(root,"index.html"),"utf8"),/href="\/book\/">Book appointment/);
 const slots=[...html.matchAll(/name="booking-time" value="([\d:]+)" required disabled><span>(.*?)<\/span>/g)].map(m=>[m[1],m[2]]);
 assert.equal(slots.length,30);assert.deepEqual(slots[0],['09:15','9:15 AM']);assert.deepEqual(slots.at(-1),['18:55','6:55 PM']);
 for(const label of ['Morning','Afternoon','Evening'])assert.ok(html.includes('<h3>'+label+'</h3>'));
 assert.match(html,/id="booking-fields" disabled/);assert.match(html,/id="booking-confirmation" tabindex="-1" hidden/);
 assert.match(html,/final price separately/);assert.match(html,/id="booking-submit" type="submit" disabled/);
});
test('deployment previews never enable live booking even with production configuration',()=>{
 const t=fs.mkdtempSync(path.join(os.tmpdir(),'fallous-booking-preview-'));fs.copyFileSync(path.join(root,'build-site.mjs'),path.join(t,'build-site.mjs'));
 execFileSync(process.execPath,[path.join(t,'build-site.mjs')],{env:{...process.env,FALLOUS_PREVIEW:'1',FALLOUS_BOOKING_API_BASE:'https://api.example.test',FALLOUS_TURNSTILE_SITE_KEY:'test_public_site_key'}});
 const h=fs.readFileSync(path.join(t,'book/index.html'),'utf8');assert.match(h,/id="book-appointment" data-api="" data-sitekey=""/);
});

test('dedicated focused checkout has no duplicate text inquiry, full navigation, marketing footer, or mobile toolbar',()=>{
 const quote=fs.readFileSync(path.join(root,'request-quote/index.html'),'utf8');
 assert.match(html,/<body class="booking-checkout">/);
 assert.match(html,/<h1>Book your appointment<\/h1>/);
 assert.match(html,/id="booking-times" hidden/);assert.match(html,/id="booking-details" hidden/);
 assert.match(html,/id="booking-selection"/);assert.match(html,/No payment is collected/);
 assert.match(html,/href="tel:\+12483361670"/);assert.match(html,/href="sms:\+12483361670"/);
 assert.doesNotMatch(html,/id="quote-form"|class="text-portal"|class="footer"|class="mobile-actions"|aria-label="Main navigation"/);
 assert.doesNotMatch(quote,/id="online-booking-form"|assets\/booking\.js/);
 assert.match(quote,/id="quote-form"/);assert.match(quote,/id="book-appointment"/);
 assert.match(fs.readFileSync(path.join(root,'services/knotless-braids/index.html'),'utf8'),/href="\/book\/\?style=knotless-braids"/);
});
