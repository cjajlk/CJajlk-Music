'use strict';
const {validRelease, canPurchase, byRelease} = ReleasePolicy;
const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normalize = v => String(v ?? '').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().replace(/œ/g,'oe').replace(/æ/g,'ae').replace(/\s+/g,' ').trim();
let tracks = [], selected = 'all';
let active = null;
const audio = new Audio();
audio.preload = 'none';
function stop() { audio.pause(); audio.removeAttribute('src'); active = null; updatePlayback(); }
function updatePlayback(){
  document.querySelectorAll('[data-preview]').forEach(b=>{
    const playing = active?.slug === b.dataset.preview && !audio.paused;
    b.textContent = playing ? 'Ⅱ Pause' : '▶ Extrait';
    b.setAttribute('aria-pressed', String(playing));
  });
  const player=$('miniPlayer');
  player.hidden=!active;
  if(active) {
    $('playingTitle').textContent=active.title;
    $('playerToggle').textContent=audio.paused?'Reprendre':'Pause';
    $('playerTime').textContent=Math.floor(audio.currentTime||0)+' / '+(active.previewDuration||45)+' s';
  }
}
audio.addEventListener('play',updatePlayback);
audio.addEventListener('pause',updatePlayback);
audio.addEventListener('timeupdate',()=>{if(active&&audio.currentTime >= (active.previewDuration||45)) { audio.pause(); audio.currentTime=0; } updatePlayback();});
audio.addEventListener('ended',()=>{audio.currentTime=0;updatePlayback();});
audio.addEventListener('error',()=>{if(active) $('playerTime').textContent='Extrait indisponible';});
async function play(track) {
  if(!track?.audioPreview) return;
  if(active?.slug===track.slug && !audio.paused) {audio.pause();return;}
  if(active?.slug!==track.slug){audio.pause();active=track;audio.src=track.audioPreview;audio.currentTime=0;}
  updatePlayback(); try{await audio.play();}catch{$('playerTime').textContent='Extrait indisponible';}
}
function listen(t){return '<a class="btn btn-secondary" href="'+esc(t.publicRelease.url)+'" target="_blank" rel="noopener noreferrer">Écouter sur YouTube Music ↗</a>';}
function card(t){
  return `<article class="release-card" id="${esc(t.slug)}">
    <a class="art-link" href="titres/${esc(t.slug)}/"><img loading="lazy" decoding="async" src="${esc(t.cover)}" alt="Pochette de ${esc(t.title)}"></a>
    <div class="release-info"><h3><a href="titres/${esc(t.slug)}/">${esc(t.title)}</a></h3>
    <p class="track-subtitle">${esc(t.artist||'CJajlk Music')} <span>·</span> ${esc(t.releaseYear||2026)}</p>
    <div class="release-actions">${t.audioPreview?'<button class="btn btn-primary" type="button" aria-pressed="false" data-preview="'+esc(t.slug)+'">▶ Extrait</button>':''}
    ${listen(t)}
    ${canPurchase(t)?'<a class="btn buy-link" href="contact.html?titre='+esc(t.slug)+'#achat">Acheter · 4,99 €</a>':''}</div></div></article>`;
}
function row(t){return `<li class="stream-row"><div><h3>${esc(t.title)}</h3><p>Single · ${esc(t.releaseYear||2026)}</p></div><a href="${esc(t.publicRelease.url)}" target="_blank" rel="noopener noreferrer" aria-label="Écouter ${esc(t.title)} sur YouTube Music">Écouter ↗</a></li>`;}
function render(){
  const q=normalize($('searchInput').value);
  let result=tracks.filter(t=>(selected==='all'||(selected==='buy'?canPurchase(t):!!t.audioPreview)) && (!q||normalize([t.title,t.artist,t.album,t.project,...(t.themes||[])].filter(Boolean).join(' ')).includes(q)));
  if($('sortOrder').value==='title') result.sort((a,b)=>a.title.localeCompare(b.title,'fr')); else result.sort(byRelease);
  const cards=result.filter(t=>t.cover), rows=result.filter(t=>!t.cover);
  $('resultCount').textContent=result.length+' titre'+(result.length===1?'':'s');
  $('catalogueCards').innerHTML=cards.map(card).join('');
  $('streamList').innerHTML=rows.map(row).join('');
  $('coverSection').hidden=cards.length===0; $('streamSection').hidden=rows.length===0;
  $('noResults').hidden=result.length!==0;
  updatePlayback();
}
document.addEventListener('DOMContentLoaded',async()=>{
  document.querySelector('.menu-toggle')?.addEventListener('click',e=>{const open=document.getElementById('main-nav').classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',String(open));});
  try {const response=await fetch('data/songs.json?v=refonte1'); if(!response.ok)throw Error(); tracks=(await response.json()).filter(validRelease).sort(byRelease); render();}
  catch{$('resultCount').textContent='Catalogue momentanément indisponible';return;}
  $('searchInput').addEventListener('input',render);$('sortOrder').addEventListener('change',render);
  document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{selected=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render();}));
  $('catalogueCards').addEventListener('click',e=>{const b=e.target.closest('[data-preview]');if(b)play(tracks.find(t=>t.slug===b.dataset.preview));});
  $('playerToggle').addEventListener('click',()=>play(active));$('closePlayer').addEventListener('click',stop);
  if(location.hash){document.getElementById(location.hash.slice(1))?.scrollIntoView();}
});
