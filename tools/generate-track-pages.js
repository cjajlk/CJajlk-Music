'use strict';
// Generate the public page or a neutral noindex placeholder; media and source metadata are never deleted.
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..','docs');
const data=JSON.parse(fs.readFileSync(path.join(root,'data','songs.json'),'utf8'));
const policy=require('../docs/assets/js/releases.js');
const base='https://cjajlk.github.io/CJajlk-Music';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nav=`<header class="site-header"><div class="container header-inner"><a class="brand" href="../../index.html"><span class="brand-white">CJAJLK</span> <span class="brand-red">MUSIC</span></a><button class="menu-toggle" aria-expanded="false" aria-controls="main-nav">Menu</button><nav id="main-nav" class="site-nav"><a href="../../index.html">Accueil</a><a class="active" href="../../catalogue.html">Catalogue</a><a href="../../about.html">À propos</a><a href="../../contact.html">Contact</a></nav></div></header>`;
const footer=`<footer class="site-footer"><div class="container footer-inner"><p>CJajlk Music © 2026</p><a href="../../contact.html">Contact</a></div></footer><script src="../../assets/js/main.js?v=refonte1"></script>`;
const head=(title,extra)=>`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)} — CJajlk Music</title>${extra}<link rel="stylesheet" href="../../assets/css/style.css?v=refonte1"></head><body>`;
const hidden=()=>head('Catalogue','<meta name="robots" content="noindex,nofollow">')+nav+`<main class="container unavailable-page"><h1>Ce titre n’est pas actuellement présenté dans le catalogue.</h1><a href="../../catalogue.html" class="btn btn-primary">Retour au catalogue</a></main>`+footer+'</body></html>\n';
function page(t){
  if(!policy.validRelease(t))return hidden();
  const link=esc(t.publicRelease.url);
  const title=esc(t.title);
  const description=esc(t.descriptionShort||'Single disponible sur YouTube Music.');
  const url=base+'/titres/'+t.slug+'/';
  const cover=t.cover?'<img src="../../'+esc(t.cover)+'" alt="Pochette de '+title+'" class="detail-cover">':'';
  return head(t.title,`<meta name="description" content="${description}"><link rel="canonical" href="${url}"><meta property="og:type" content="music.song"><meta property="og:title" content="${title} — CJajlk Music"><meta property="og:description" content="${description}">${t.cover?'<meta property="og:image" content="'+base+'/'+esc(t.cover)+'">':''}`)+nav+`
   <main class="container detail-page">
    <a class="back-link" href="../../catalogue.html">← Retour au catalogue</a>
    <section class="detail-grid">${cover}<div class="detail-info"><p class="section-pretitle">Single · ${esc(t.releaseYear||2026)}</p><h1>${title}</h1><p class="track-subtitle">${esc(t.artist||'CJajlk Music')}</p><p>${esc(t.descriptionLong||t.descriptionShort||'')}</p>
    ${t.audioPreview?'<p class="preview-label">Écouter l’extrait</p><audio controls preload="none" controlslist="nodownload" data-preview-duration="'+(Number(t.previewDuration)||45)+'" src="../../'+esc(t.audioPreview)+'"></audio>':''}
    <div class="release-actions"><a class="btn btn-primary" href="${link}" target="_blank" rel="noopener noreferrer">Écouter sur YouTube Music ↗</a>${policy.canPurchase(t)?'<a class="btn btn-secondary" href="../../contact.html?titre='+esc(t.slug)+'#achat">Acheter · 4,99 €</a>':''}</div>
    <a class="detail-review" href="../../contact.html?avis=${esc(t.slug)}#avis">Laisser un avis</a></div></section>
   </main>`+footer+'<script src="../../assets/js/audio-player.js"></script></body></html>\n';
}
for(const t of data){
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(t.slug))throw Error('Slug invalide');
  // Releases with no local assets link directly to the streaming platform.
  if(!t.cover&&!t.audioPreview)continue;
  const dir=path.join(root,'titres',t.slug);fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'index.html'),page(t));
}
const urls=['','catalogue.html','about.html','contact.html',...data.filter(t=>policy.validRelease(t)&&t.cover).map(t=>'titres/'+t.slug+'/')];
fs.writeFileSync(path.join(root,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(p=>'  <url><loc>'+base+'/'+p+'</loc></url>').join('\n')+'\n</urlset>\n');
