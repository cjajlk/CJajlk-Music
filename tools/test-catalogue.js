'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const root=path.join(__dirname,'..','docs');
const data=JSON.parse(fs.readFileSync(path.join(root,'data','songs.json')));
const policy=require('../docs/assets/js/releases.js');
const published=data.filter(policy.validRelease);
assert.equal(published.length,21);
assert.equal(data.filter(policy.canPurchase).length,2);
assert.equal(data.filter(t=>!policy.validRelease(t)).length,15);
assert.equal(new Set(data.map(t=>t.slug)).size,data.length);
const sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
for(const t of data.filter(t=>t.cover)){
 const detail=fs.readFileSync(path.join(root,'titres',t.slug,'index.html'),'utf8');
 if(!policy.validRelease(t)){
   assert(detail.includes('noindex,nofollow'));
   assert(!detail.includes(t.cover));
   assert(!detail.includes(t.audioPreview));
   assert(!detail.includes('Acheter'));
   assert(!sitemap.includes('/titres/'+t.slug+'/'));
 } else{
   assert(detail.includes(t.publicRelease.url));
   assert.equal(detail.includes('Acheter · 4,99 €'),policy.canPurchase(t));
   assert(sitemap.includes('/titres/'+t.slug+'/'));
 }
}
function createEl(){return {value:'',innerHTML:'',textContent:'',hidden:false,disabled:false,handlers:{},dataset:{},addEventListener(e,fn){this.handlers[e]=fn;},classList:{toggle(){},add(){},remove(){}},setAttribute(){},click(){this.handlers.click?.({target:this,currentTarget:this});}}}
function setup(script,ids,url='https://example.test/'){
 const elements=Object.fromEntries(ids.map(id=>[id,createEl()]));
 let ready;
 const document={getElementById:id=>elements[id]??null,querySelector:()=>null,querySelectorAll:()=>[],addEventListener:(e,fn)=>{if(e==='DOMContentLoaded')ready=fn;},body:{classList:{contains:x=>x==='contact-page'}}};
 const location=new URL(url);
 const context={document,ReleasePolicy:policy,fetch:async()=>({ok:true,json:async()=>data}),URL,URLSearchParams,location,window:{location},Audio:class {constructor(){this.paused=true;this.currentTime=0;}addEventListener(){}},console};
 vm.createContext(context);vm.runInContext(fs.readFileSync(path.join(root,'assets','js',script),'utf8'),context);
 return {elements,context,ready:()=>ready()};
}
(async()=>{
 let {elements:e,context,ready}=setup('catalogue.js',['miniPlayer','searchInput','sortOrder','resultCount','catalogueCards','streamList','coverSection','streamSection','noResults','playerToggle','closePlayer']);
 await ready();
 assert.equal(e.resultCount.textContent,'21 titres');assert.equal((e.catalogueCards.innerHTML.match(/class="release-card"/g)||[]).length,7);
 assert.equal((e.streamList.innerHTML.match(/class="stream-row"/g)||[]).length,14);
 e.searchInput.value='petit à petit';e.searchInput.handlers.input();assert.equal(e.resultCount.textContent,'0 titres');
 e.searchInput.value='brise';e.searchInput.handlers.input();assert.equal(e.resultCount.textContent,'1 titre');
 e.searchInput.value='';vm.runInContext("selected='buy';render()",context);assert.equal(e.resultCount.textContent,'2 titres');
 for(const t of data.filter(t=>!policy.validRelease(t)))assert(!e.catalogueCards.innerHTML.includes(t.title));
 ({elements:e,ready}=setup('main.js',['selectTrack','emailRequest','reviewTrack','reviewNickname','reviewRating','reviewComment','sendReviewEmail'],'https://example.test/contact.html?titre=petit-a-petit'));
 ready();await new Promise(r=>setImmediate(r));
 assert.equal((e.selectTrack.innerHTML.match(/<option/g)||[]).length,2);assert(e.emailRequest.disabled);
 assert.equal((e.reviewTrack.innerHTML.match(/<option/g)||[]).length,21);
 for(const t of data.filter(t=>!policy.validRelease(t)))assert(!e.reviewTrack.innerHTML.includes(t.title));
 console.log('OK: 21 titres publics, 15 masqués, 2 achats, 22 fiches, sitemap, recherche accent-insensible, formulaire et avis.');
})().catch(err=>{console.error(err);process.exit(1);});
